#![no_main]
#![no_std]
extern crate alloc;
use alloc::{string::String, vec, vec::Vec};
use ethabi::{encode, decode, Token, ParamType};
use polkavm_derive::polkavm_export;
use simplealloc::SimpleAlloc;
use uapi::{HostFn, HostFnImpl as api, StorageFlags, ReturnFlags};

#[global_allocator]
static ALLOCATOR: SimpleAlloc<51200> = SimpleAlloc::new(); // 50KB allocator

// Storage key prefixes
const KEY_OWNER: [u8; 32] = [0u8; 32];
const PREFIX_ORGANIZER: u8 = 1;
const PREFIX_PROJECT: u8 = 2;
const PREFIX_VOTES: u8 = 3;
const PREFIX_HAS_VOTED: u8 = 4;
const PREFIX_PROJECT_COUNT: u8 = 5;
const PREFIX_VOTING_ACTIVE: u8 = 6;
const PREFIX_ALL_ORGANIZERS: u8 = 7;
const PREFIX_ORGANIZER_COUNT: u8 = 8;
const PREFIX_PROJECT_REMOVED: u8 = 9;
const PREFIX_ROUND_START_TIME: u8 = 10;
const PREFIX_ROUND_END_TIME: u8 = 11;

// Function selectors (keccak256 first 4 bytes - standard Ethereum)
const SELECTOR_ADD_ORGANIZER: [u8; 4] = [0xe4, 0x72, 0x5f, 0x02]; // addOrganizer(address)
const SELECTOR_REMOVE_ORGANIZER: [u8; 4] = [0x44, 0xad, 0xe5, 0x6d]; // removeOrganizer(address)
const SELECTOR_IS_ORGANIZER: [u8; 4] = [0x41, 0x67, 0x6f, 0x15]; // isOrganizer(address)
const SELECTOR_GET_ALL_ORGANIZERS: [u8; 4] = [0x1e, 0x67, 0xf7, 0x21]; // getAllOrganizers()
const SELECTOR_ADD_PROJECT: [u8; 4] = [0x0e, 0xd0, 0x47, 0xd4]; // addProject(string)
const SELECTOR_REMOVE_PROJECT: [u8; 4] = [0x58, 0x73, 0xf9, 0x98]; // removeProject(uint256)
const SELECTOR_UPDATE_PROJECT: [u8; 4] = [0xbb, 0xc3, 0xa7, 0xf3]; // updateProject(uint256,string)
const SELECTOR_GET_PROJECT: [u8; 4] = [0xf0, 0xf3, 0xf2, 0xc8]; // getProject(uint256)
const SELECTOR_GET_PROJECT_COUNT: [u8; 4] = [0x3b, 0xcf, 0xf3, 0xb0]; // getProjectCount()
const SELECTOR_GET_ALL_PROJECTS: [u8; 4] = [0xc0, 0x3f, 0x22, 0x0e]; // getAllProjectsWithVotes()
const SELECTOR_START_VOTING: [u8; 4] = [0x1e, 0xc6, 0xb6, 0x0a]; // startVoting()
const SELECTOR_STOP_VOTING: [u8; 4] = [0xfa, 0xb2, 0xf8, 0x6b]; // stopVoting()
const SELECTOR_IS_VOTING_ACTIVE: [u8; 4] = [0x47, 0xcf, 0x6f, 0x76]; // isVotingActive()
const SELECTOR_VOTE: [u8; 4] = [0x01, 0x21, 0xb9, 0x3f]; // vote(uint256)
const SELECTOR_UNVOTE: [u8; 4] = [0x51, 0xec, 0x42, 0x85]; // unvote(uint256)
const SELECTOR_GET_VOTES: [u8; 4] = [0xff, 0x98, 0x10, 0x99]; // getVotes(uint256)
const SELECTOR_HAS_VOTED: [u8; 4] = [0x42, 0x54, 0x58, 0x25]; // hasVoted(address,uint256)
const SELECTOR_CLEAR_VOTES: [u8; 4] = [0xac, 0x12, 0x24, 0xa5]; // clearVotes(uint256)

// Helper functions for storage keys
fn get_organizer_key(address: &[u8; 20]) -> [u8; 32] {
    let mut key = [0u8; 32];
    key[0] = PREFIX_ORGANIZER;
    key[1..21].copy_from_slice(address);
    key
}

fn get_project_key(project_id: u32) -> [u8; 32] {
    let mut key = [0u8; 32];
    key[0] = PREFIX_PROJECT;
    key[1..5].copy_from_slice(&project_id.to_le_bytes());
    key
}

fn get_votes_key(project_id: u32) -> [u8; 32] {
    let mut key = [0u8; 32];
    key[0] = PREFIX_VOTES;
    key[1..5].copy_from_slice(&project_id.to_le_bytes());
    key
}

fn get_project_removed_key(project_id: u32) -> [u8; 32] {
    let mut key = [0u8; 32];
    key[0] = PREFIX_PROJECT_REMOVED;
    key[1..5].copy_from_slice(&project_id.to_le_bytes());
    key
}

fn get_organizer_list_key(index: u32) -> [u8; 32] {
    let mut key = [0u8; 32];
    key[0] = PREFIX_ALL_ORGANIZERS;
    key[1..5].copy_from_slice(&index.to_le_bytes());
    key
}

fn get_has_voted_key(voter: &[u8; 20], project_id: u32) -> [u8; 32] {
    let mut key = [0u8; 32];
    key[0] = PREFIX_HAS_VOTED;
    let mut data = [0u8; 24];
    data[..20].copy_from_slice(voter);
    data[20..24].copy_from_slice(&project_id.to_le_bytes());
    let mut hash = [0u8; 32];
    api::hash_keccak_256(&data, &mut hash);
    key[1..].copy_from_slice(&hash[..31]);
    key
}

fn get_project_count_key() -> [u8; 32] {
    let mut key = [0u8; 32];
    key[0] = PREFIX_PROJECT_COUNT;
    key
}

fn get_organizer_count_key() -> [u8; 32] {
    let mut key = [0u8; 32];
    key[0] = PREFIX_ORGANIZER_COUNT;
    key
}

fn get_voting_active_key() -> [u8; 32] {
    let mut key = [0u8; 32];
    key[0] = PREFIX_VOTING_ACTIVE;
    key
}

fn get_round_start_time_key() -> [u8; 32] {
    let mut key = [0u8; 32];
    key[0] = PREFIX_ROUND_START_TIME;
    key
}

fn get_round_end_time_key() -> [u8; 32] {
    let mut key = [0u8; 32];
    key[0] = PREFIX_ROUND_END_TIME;
    key
}

// Storage helpers
fn save_address(key: &[u8; 32], address: &[u8; 20]) {
    api::set_storage(StorageFlags::empty(), key, address);
}

fn get_address(key: &[u8; 32]) -> Option<[u8; 20]> {
    let mut buffer = [0u8; 20];
    match api::get_storage(StorageFlags::empty(), key, &mut &mut buffer[..]) {
        Ok(_) => Some(buffer),
        Err(_) => None,
    }
}

fn save_bool(key: &[u8; 32], value: bool) {
    api::set_storage(StorageFlags::empty(), key, &[value as u8]);
}

fn get_bool(key: &[u8; 32]) -> bool {
    let mut buffer = [0u8; 1];
    match api::get_storage(StorageFlags::empty(), key, &mut &mut buffer[..]) {
        Ok(_) => buffer[0] != 0,
        Err(_) => false,
    }
}

fn save_u32(key: &[u8; 32], value: u32) {
    api::set_storage(StorageFlags::empty(), key, &value.to_le_bytes());
}

fn get_u32(key: &[u8; 32]) -> u32 {
    let mut buffer = [0u8; 4];
    match api::get_storage(StorageFlags::empty(), key, &mut &mut buffer[..]) {
        Ok(_) => u32::from_le_bytes(buffer),
        Err(_) => 0,
    }
}

fn save_u64(key: &[u8; 32], value: u64) {
    api::set_storage(StorageFlags::empty(), key, &value.to_le_bytes());
}

fn get_u64(key: &[u8; 32]) -> u64 {
    let mut buffer = [0u8; 8];
    match api::get_storage(StorageFlags::empty(), key, &mut &mut buffer[..]) {
        Ok(_) => u64::from_le_bytes(buffer),
        Err(_) => 0,
    }
}

fn save_string(key: &[u8; 32], value: &[u8]) {
    api::set_storage(StorageFlags::empty(), key, value);
}

fn get_string(key: &[u8; 32]) -> Option<Vec<u8>> {
    // Try with a reasonable buffer size
    let mut buffer = vec![0u8; 512];
    let mut buf_ref = &mut buffer[..];
    match api::get_storage(StorageFlags::empty(), key, &mut buf_ref) {
        Ok(_) => {
            // Find actual length by looking for trailing zeros
            let len = buffer.iter().rposition(|&b| b != 0).map(|i| i + 1).unwrap_or(0);
            if len == 0 {
                None
            } else {
                Some(buffer[..len].to_vec())
            }
        },
        Err(_) => None,
    }
}

fn is_owner(origin: &[u8; 20]) -> bool {
    match get_address(&KEY_OWNER) {
        Some(owner) => owner == *origin,
        None => false,
    }
}

fn get_origin() -> [u8; 20] {
    let mut origin = [0u8; 20];
    api::caller(&mut origin);
    origin
}

fn get_timestamp() -> u64 {
    let mut timestamp_bytes = [0u8; 32];
    api::now(&mut timestamp_bytes);
    let mut timestamp_u64_bytes = [0u8; 8];
    timestamp_u64_bytes.copy_from_slice(&timestamp_bytes[0..8]);
    u64::from_le_bytes(timestamp_u64_bytes)
}

// Contract functions
fn add_organizer(organizer_address: [u8; 20]) {
    let origin = get_origin();
    assert!(is_owner(&origin), "NOT_OWNER");

    // Check if already an organizer
    let organizer_key = get_organizer_key(&organizer_address);
    if !get_bool(&organizer_key) {
        save_bool(&organizer_key, true);

        // Add to organizer list
        let count_key = get_organizer_count_key();
        let count = get_u32(&count_key);
        let list_key = get_organizer_list_key(count);
        save_address(&list_key, &organizer_address);
        save_u32(&count_key, count + 1);
    }
}

fn remove_organizer(organizer_address: [u8; 20]) {
    let origin = get_origin();
    assert!(is_owner(&origin), "NOT_OWNER");

    let organizer_key = get_organizer_key(&organizer_address);
    save_bool(&organizer_key, false);

    // Remove from list (swap with last)
    let count_key = get_organizer_count_key();
    let count = get_u32(&count_key);

    if count == 0 {
        return;
    }

    // Find the organizer in the list
    for i in 0..count {
        let list_key = get_organizer_list_key(i);
        if let Some(addr) = get_address(&list_key) {
            if addr == organizer_address {
                // Swap with last element
                let last_key = get_organizer_list_key(count - 1);
                if let Some(last_addr) = get_address(&last_key) {
                    save_address(&list_key, &last_addr);
                }
                save_u32(&count_key, count - 1);
                break;
            }
        }
    }
}

fn is_organizer(address: [u8; 20]) -> bool {
    get_bool(&get_organizer_key(&address))
}

fn get_all_organizers() -> Vec<[u8; 20]> {
    let count_key = get_organizer_count_key();
    let count = get_u32(&count_key);
    let mut organizers = Vec::new();

    for i in 0..count {
        let list_key = get_organizer_list_key(i);
        if let Some(addr) = get_address(&list_key) {
            organizers.push(addr);
        }
    }

    organizers
}

fn add_project(metadata: Vec<u8>) -> u32 {
    let origin = get_origin();
    assert!(is_organizer(origin), "NOT_ORGANIZER");
    assert!(metadata.len() > 0, "EMPTY_METADATA");
    assert!(metadata.len() <= 512, "METADATA_TOO_LONG");

    let count_key = get_project_count_key();
    let project_id = get_u32(&count_key);

    let project_key = get_project_key(project_id);
    save_string(&project_key, &metadata);

    // Initialize vote count to 0
    let votes_key = get_votes_key(project_id);
    save_u32(&votes_key, 0);

    // Mark as not removed
    let removed_key = get_project_removed_key(project_id);
    save_bool(&removed_key, false);

    save_u32(&count_key, project_id + 1);

    project_id
}

fn remove_project(project_id: u32) {
    let origin = get_origin();
    assert!(is_organizer(origin), "NOT_ORGANIZER");

    // Verify project exists
    let count_key = get_project_count_key();
    let count = get_u32(&count_key);
    assert!(project_id < count, "PROJECT_NOT_FOUND");

    // Mark as removed
    let removed_key = get_project_removed_key(project_id);
    save_bool(&removed_key, true);
}

fn update_project(project_id: u32, metadata: Vec<u8>) {
    let origin = get_origin();
    assert!(is_organizer(origin), "NOT_ORGANIZER");

    // Verify project exists
    let count_key = get_project_count_key();
    let count = get_u32(&count_key);
    assert!(project_id < count, "PROJECT_NOT_FOUND");

    assert!(metadata.len() > 0, "EMPTY_METADATA");
    assert!(metadata.len() <= 512, "METADATA_TOO_LONG");

    // Update metadata
    let project_key = get_project_key(project_id);
    save_string(&project_key, &metadata);
}

fn get_project(project_id: u32) -> Vec<u8> {
    let project_key = get_project_key(project_id);
    get_string(&project_key).unwrap_or_else(|| vec![])
}

fn get_project_count() -> u32 {
    get_u32(&get_project_count_key())
}

fn get_all_projects() -> Vec<(u32, Vec<u8>, u32)> {
    let count_key = get_project_count_key();
    let count = get_u32(&count_key);
    let mut projects = Vec::new();

    for i in 0..count {
        let removed_key = get_project_removed_key(i);
        if !get_bool(&removed_key) {
            let project_key = get_project_key(i);
            let metadata = get_string(&project_key).unwrap_or_else(|| vec![]);

            let votes_key = get_votes_key(i);
            let votes = get_u32(&votes_key);

            projects.push((i, metadata, votes));
        }
    }

    projects
}

fn start_voting() {
    let origin = get_origin();
    assert!(is_organizer(origin), "NOT_ORGANIZER");

    let key = get_voting_active_key();
    save_bool(&key, true);

    // Save start time
    let start_key = get_round_start_time_key();
    let timestamp = get_timestamp();
    save_u64(&start_key, timestamp);
}

fn stop_voting() {
    let origin = get_origin();
    assert!(is_organizer(origin), "NOT_ORGANIZER");

    let key = get_voting_active_key();
    save_bool(&key, false);

    // Save end time
    let end_key = get_round_end_time_key();
    let timestamp = get_timestamp();
    save_u64(&end_key, timestamp);
}

fn is_voting_active() -> bool {
    get_bool(&get_voting_active_key())
}

fn vote(project_id: u32) {
    let origin = get_origin();

    // Check voting is active
    assert!(is_voting_active(), "VOTING_NOT_ACTIVE");

    // Verify project exists
    let count_key = get_project_count_key();
    let count = get_u32(&count_key);
    assert!(project_id < count, "PROJECT_NOT_FOUND");

    // Verify project is not removed
    let removed_key = get_project_removed_key(project_id);
    assert!(!get_bool(&removed_key), "PROJECT_REMOVED");

    // Check if already voted
    let vote_key = get_has_voted_key(&origin, project_id);
    assert!(!get_bool(&vote_key), "ALREADY_VOTED");

    // Mark as voted
    save_bool(&vote_key, true);

    // Increment vote count
    let votes_key = get_votes_key(project_id);
    let votes = get_u32(&votes_key);
    save_u32(&votes_key, votes + 1);
}

fn unvote(project_id: u32) {
    let origin = get_origin();

    // Check voting is active
    assert!(is_voting_active(), "VOTING_NOT_ACTIVE");

    // Check if has voted
    let vote_key = get_has_voted_key(&origin, project_id);
    assert!(get_bool(&vote_key), "NOT_VOTED");

    // Remove vote
    save_bool(&vote_key, false);

    // Decrement vote count
    let votes_key = get_votes_key(project_id);
    let votes = get_u32(&votes_key);
    if votes > 0 {
        save_u32(&votes_key, votes - 1);
    }
}

fn get_votes(project_id: u32) -> u32 {
    let votes_key = get_votes_key(project_id);
    get_u32(&votes_key)
}

fn has_voted(voter: [u8; 20], project_id: u32) -> bool {
    let vote_key = get_has_voted_key(&voter, project_id);
    get_bool(&vote_key)
}

fn clear_votes(project_id: u32) {
    let origin = get_origin();
    assert!(is_owner(&origin), "NOT_OWNER");

    let votes_key = get_votes_key(project_id);
    save_u32(&votes_key, 0);
}

fn dispatch(selector: [u8; 4], data: &[u8]) {
    match selector {
        SELECTOR_ADD_ORGANIZER => {
            let decoded = decode(&[ParamType::Address], data)
                .expect("Failed to decode params");
            let mut organizer_address = [0u8; 20];
            if let Token::Address(addr) = &decoded[0] {
                organizer_address.copy_from_slice(&addr.0);
            }
            add_organizer(organizer_address);
            api::return_value(ReturnFlags::empty(), &encode(&[Token::Bool(true)]));
        },
        SELECTOR_REMOVE_ORGANIZER => {
            let decoded = decode(&[ParamType::Address], data)
                .expect("Failed to decode params");
            let mut organizer_address = [0u8; 20];
            if let Token::Address(addr) = &decoded[0] {
                organizer_address.copy_from_slice(&addr.0);
            }
            remove_organizer(organizer_address);
            api::return_value(ReturnFlags::empty(), &encode(&[Token::Bool(true)]));
        },
        SELECTOR_IS_ORGANIZER => {
            let decoded = decode(&[ParamType::Address], data)
                .expect("Failed to decode params");
            let mut address = [0u8; 20];
            if let Token::Address(addr) = &decoded[0] {
                address.copy_from_slice(&addr.0);
            }
            let result = is_organizer(address);
            api::return_value(ReturnFlags::empty(), &encode(&[Token::Bool(result)]));
        },
        SELECTOR_GET_ALL_ORGANIZERS => {
            let organizers = get_all_organizers();
            let addresses: Vec<Token> = organizers.iter()
                .map(|addr| Token::Address((*addr).into()))
                .collect();
            api::return_value(ReturnFlags::empty(), &encode(&[Token::Array(addresses)]));
        },
        SELECTOR_ADD_PROJECT => {
            let decoded = decode(&[ParamType::String], data)
                .expect("Failed to decode params");
            let metadata = if let Token::String(s) = &decoded[0] {
                s.as_bytes().to_vec()
            } else {
                panic!("Invalid metadata");
            };
            let project_id = add_project(metadata);
            api::return_value(ReturnFlags::empty(), &encode(&[Token::Uint(project_id.into())]));
        },
        SELECTOR_REMOVE_PROJECT => {
            let decoded = decode(&[ParamType::Uint(256)], data)
                .expect("Failed to decode params");
            let project_id = if let Token::Uint(id) = &decoded[0] {
                id.as_u32()
            } else {
                panic!("Invalid project ID");
            };
            remove_project(project_id);
            api::return_value(ReturnFlags::empty(), &encode(&[Token::Bool(true)]));
        },
        SELECTOR_UPDATE_PROJECT => {
            let decoded = decode(&[ParamType::Uint(256), ParamType::String], data)
                .expect("Failed to decode params");
            let project_id = if let Token::Uint(id) = &decoded[0] {
                id.as_u32()
            } else {
                panic!("Invalid project ID");
            };
            let metadata = if let Token::String(s) = &decoded[1] {
                s.as_bytes().to_vec()
            } else {
                panic!("Invalid metadata");
            };
            update_project(project_id, metadata);
            api::return_value(ReturnFlags::empty(), &encode(&[Token::Bool(true)]));
        },
        SELECTOR_GET_PROJECT => {
            let decoded = decode(&[ParamType::Uint(256)], data)
                .expect("Failed to decode params");
            let project_id = if let Token::Uint(id) = &decoded[0] {
                id.as_u32()
            } else {
                panic!("Invalid project ID");
            };
            let project = get_project(project_id);
            let project_string = String::from_utf8_lossy(&project).into_owned();
            api::return_value(ReturnFlags::empty(), &encode(&[Token::String(project_string)]));
        },
        SELECTOR_GET_PROJECT_COUNT => {
            let count = get_project_count();
            api::return_value(ReturnFlags::empty(), &encode(&[Token::Uint(count.into())]));
        },
        SELECTOR_GET_ALL_PROJECTS => {
            let projects = get_all_projects();
            let encoded_projects: Vec<Token> = projects.iter().map(|(id, metadata, votes)| {
                Token::Tuple(vec![
                    Token::Uint((*id).into()),
                    Token::String(String::from_utf8_lossy(metadata).into_owned()),
                    Token::Uint((*votes).into())
                ])
            }).collect();
            api::return_value(ReturnFlags::empty(), &encode(&[Token::Array(encoded_projects)]));
        },
        SELECTOR_START_VOTING => {
            start_voting();
            api::return_value(ReturnFlags::empty(), &encode(&[Token::Bool(true)]));
        },
        SELECTOR_STOP_VOTING => {
            stop_voting();
            api::return_value(ReturnFlags::empty(), &encode(&[Token::Bool(true)]));
        },
        SELECTOR_IS_VOTING_ACTIVE => {
            let active = is_voting_active();
            api::return_value(ReturnFlags::empty(), &encode(&[Token::Bool(active)]));
        },
        SELECTOR_VOTE => {
            let decoded = decode(&[ParamType::Uint(256)], data)
                .expect("Failed to decode params");
            let project_id = if let Token::Uint(id) = &decoded[0] {
                id.as_u32()
            } else {
                panic!("Invalid project ID");
            };
            vote(project_id);
            api::return_value(ReturnFlags::empty(), &encode(&[Token::Bool(true)]));
        },
        SELECTOR_UNVOTE => {
            let decoded = decode(&[ParamType::Uint(256)], data)
                .expect("Failed to decode params");
            let project_id = if let Token::Uint(id) = &decoded[0] {
                id.as_u32()
            } else {
                panic!("Invalid project ID");
            };
            unvote(project_id);
            api::return_value(ReturnFlags::empty(), &encode(&[Token::Bool(true)]));
        },
        SELECTOR_GET_VOTES => {
            let decoded = decode(&[ParamType::Uint(256)], data)
                .expect("Failed to decode params");
            let project_id = if let Token::Uint(id) = &decoded[0] {
                id.as_u32()
            } else {
                panic!("Invalid project ID");
            };
            let votes = get_votes(project_id);
            api::return_value(ReturnFlags::empty(), &encode(&[Token::Uint(votes.into())]));
        },
        SELECTOR_HAS_VOTED => {
            let decoded = decode(&[ParamType::Address, ParamType::Uint(256)], data)
                .expect("Failed to decode params");
            let mut voter = [0u8; 20];
            if let Token::Address(addr) = &decoded[0] {
                voter.copy_from_slice(&addr.0);
            }
            let project_id = if let Token::Uint(id) = &decoded[1] {
                id.as_u32()
            } else {
                panic!("Invalid project ID");
            };
            let voted = has_voted(voter, project_id);
            api::return_value(ReturnFlags::empty(), &encode(&[Token::Bool(voted)]));
        },
        SELECTOR_CLEAR_VOTES => {
            let decoded = decode(&[ParamType::Uint(256)], data)
                .expect("Failed to decode params");
            let project_id = if let Token::Uint(id) = &decoded[0] {
                id.as_u32()
            } else {
                panic!("Invalid project ID");
            };
            clear_votes(project_id);
            api::return_value(ReturnFlags::empty(), &encode(&[Token::Bool(true)]));
        },
        _ => {
            // Unknown selector - handle as fallback
            api::return_value(ReturnFlags::empty(), &[]);
        }
    }
}

#[no_mangle]
#[polkavm_export]
pub extern "C" fn deploy() {
    let origin = get_origin();
    save_address(&KEY_OWNER, &origin);

    // Initialize counters
    save_u32(&get_project_count_key(), 0);
    save_u32(&get_organizer_count_key(), 0);
    save_bool(&get_voting_active_key(), false);
}

#[no_mangle]
#[polkavm_export]
pub extern "C" fn call() {
    let length = api::call_data_size() as usize;
    if length == 0 {
        api::return_value(ReturnFlags::empty(), &[]);
    }
    if length < 4 {
        api::return_value(ReturnFlags::REVERT, b"Invalid input");
    }

    let mut selector = [0u8; 4];
    api::call_data_copy(&mut selector, 0);

    let data_len = length.saturating_sub(4).min(10240);
    let mut data = vec![0u8; data_len];
    if data_len > 0 {
        api::call_data_copy(&mut data, 4);
    }

    dispatch(selector, &data);
}

#[panic_handler]
fn panic(_info: &core::panic::PanicInfo) -> ! {
    unsafe {
        core::arch::asm!("unimp");
        core::hint::unreachable_unchecked();
    }
}
