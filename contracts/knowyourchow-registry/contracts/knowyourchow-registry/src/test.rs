#![cfg(test)]

use super::*;
use soroban_sdk::{
    testutils::Address as _,
    BytesN, Env, String,
};

#[test]
fn test_register_and_retrieve_batch() {
    let env = Env::default();
    env.mock_all_auths();

    let admin = Address::generate(&env);
    let contract_id = env.register(Contract, (&admin,));
    let client = ContractClient::new(&env, &contract_id);

    let batch_id = String::from_str(&env, "KURC-TOMATO-001");
    let batch_hash = BytesN::from_array(&env, &[7u8; 32]);

    let registered = client.register_batch(&admin, &batch_id, &batch_hash);
    assert!(registered);

    let stored_hash = client.get_batch_hash(&batch_id);

    assert_eq!(stored_hash, Some(batch_hash));
}

#[test]
fn test_duplicate_batch_is_rejected() {
    let env = Env::default();
    env.mock_all_auths();

    let admin = Address::generate(&env);
    let contract_id = env.register(Contract, (&admin,));
    let client = ContractClient::new(&env, &contract_id);

    let batch_id = String::from_str(&env, "KURC-TOMATO-002");
    let batch_hash = BytesN::from_array(&env, &[8u8; 32]);

    assert!(client.register_batch(&admin, &batch_id, &batch_hash));

    assert!(!client.register_batch(&admin, &batch_id, &batch_hash));
}

#[test]
fn test_verify_correct_and_incorrect_hash() {
    let env = Env::default();
    env.mock_all_auths();

    let admin = Address::generate(&env);
    let contract_id = env.register(Contract, (&admin,));
    let client = ContractClient::new(&env, &contract_id);

    let batch_id = String::from_str(&env, "KURC-TOMATO-003");
    let correct_hash = BytesN::from_array(&env, &[9u8; 32]);
    let incorrect_hash = BytesN::from_array(&env, &[5u8; 32]);

    client.register_batch(&admin, &batch_id, &correct_hash);

    assert!(client.verify_batch(&batch_id, &correct_hash));
    assert!(!client.verify_batch(&batch_id, &incorrect_hash));
}

#[test]
fn test_unknown_batch_fails_verification() {
    let env = Env::default();

    let admin = Address::generate(&env);
    let contract_id = env.register(Contract, (&admin,));
    let client = ContractClient::new(&env, &contract_id);

    let batch_id = String::from_str(&env, "UNKNOWN-BATCH");
    let submitted_hash = BytesN::from_array(&env, &[3u8; 32]);

    assert!(!client.verify_batch(&batch_id, &submitted_hash));
}