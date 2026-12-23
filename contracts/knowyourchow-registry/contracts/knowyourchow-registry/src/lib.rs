#![no_std]

use soroban_sdk::{
    contract, contractimpl, contracttype, Address, BytesN, Env, String,
};

// 30 days, assuming approximately 17,280 ledgers per day.
const TTL_GAP: u32 = 30 * 17_280;

#[contract]
pub struct Contract;

#[contracttype]
pub enum DataKey {
    Admin,
    Batch(String),
}

// Extend the contract instance and its code when needed.
fn extend_instance_ttl(env: &Env) {
    let max_ttl = env.storage().max_ttl();
    let threshold = max_ttl.saturating_sub(TTL_GAP);

    env.storage()
        .instance()
        .extend_ttl(threshold, max_ttl);
}

// Extend an individual batch fingerprint when needed.
fn extend_batch_ttl(env: &Env, key: &DataKey) {
    let max_ttl = env.storage().max_ttl();
    let threshold = max_ttl.saturating_sub(TTL_GAP);

    env.storage()
        .persistent()
        .extend_ttl(key, threshold, max_ttl);
}

#[contractimpl]
impl Contract {
    // Set the authorised administrator when the contract is deployed.
    pub fn __constructor(env: Env, admin: Address) {
        env.storage().instance().set(&DataKey::Admin, &admin);
        extend_instance_ttl(&env);
    }

    // Register a batch and its 32-byte SHA-256 fingerprint.
    pub fn register_batch(
        env: Env,
        admin: Address,
        batch_id: String,
        batch_hash: BytesN<32>,
    ) -> bool {
        extend_instance_ttl(&env);

        let stored_admin: Address =
            env.storage().instance().get(&DataKey::Admin).unwrap();

        if admin != stored_admin {
            panic!("Unauthorized administrator");
        }

        admin.require_auth();

        let key = DataKey::Batch(batch_id);

        if env.storage().persistent().has(&key) {
            extend_batch_ttl(&env, &key);
            return false;
        }

        env.storage().persistent().set(&key, &batch_hash);
        extend_batch_ttl(&env, &key);

        true
    }

    // Retrieve the registered fingerprint for a batch.
    pub fn get_batch_hash(
        env: Env,
        batch_id: String,
    ) -> Option<BytesN<32>> {
        extend_instance_ttl(&env);

        let key = DataKey::Batch(batch_id);

        let stored_hash: Option<BytesN<32>> =
            env.storage().persistent().get(&key);

        if stored_hash.is_some() {
            extend_batch_ttl(&env, &key);
        }

        stored_hash
    }

    // Compare a submitted fingerprint with the registered fingerprint.
    pub fn verify_batch(
        env: Env,
        batch_id: String,
        submitted_hash: BytesN<32>,
    ) -> bool {
        extend_instance_ttl(&env);

        let key = DataKey::Batch(batch_id);

        let stored_hash: Option<BytesN<32>> =
            env.storage().persistent().get(&key);

        if stored_hash.is_some() {
            extend_batch_ttl(&env, &key);
        }

        match stored_hash {
            Some(hash) => hash == submitted_hash,
            None => false,
        }
    }
}

mod test;