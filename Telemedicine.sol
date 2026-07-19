// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/AccessControl.sol";

/**
 * @title Telemedicine Protocol
 * @dev Handles RBAC, Medical Record hashes, and Doctor-Patient Access
 */
contract Telemedicine is AccessControl {
    bytes32 public constant DOCTOR_ROLE = keccak256("DOCTOR_ROLE");
    bytes32 public constant ADMIN_ROLE = keccak256("ADMIN_ROLE");

    struct Record {
        string ipfsHash;
        uint256 timestamp;
        address doctor; // Doctor who uploaded/updated
        string description;
    }

    // patient address => Record[]
    mapping(address => Record[]) private patientRecords;
    
    // patient address => doctor address => hasAccess
    mapping(address => mapping(address => bool)) public doctorAccess;

    event RecordAdded(address indexed patient, address indexed doctor, string ipfsHash);
    event AccessGranted(address indexed patient, address indexed doctor);
    event AccessRevoked(address indexed patient, address indexed doctor);

    constructor() {
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(ADMIN_ROLE, msg.sender);
    }

    modifier onlyAuthorizedDoctor(address patient) {
        require(hasRole(DOCTOR_ROLE, msg.sender), "Caller is not a doctor");
        require(doctorAccess[patient][msg.sender], "Doctor not authorized by patient");
        _;
    }

    function addDoctor(address account) external onlyRole(ADMIN_ROLE) {
        grantRole(DOCTOR_ROLE, account);
    }

    function grantAccess(address doctor) external {
        doctorAccess[msg.sender][doctor] = true;
        emit AccessGranted(msg.sender, doctor);
    }

    function revokeAccess(address doctor) external {
        doctorAccess[msg.sender][doctor] = false;
        emit AccessRevoked(msg.sender, doctor);
    }

    function addMedicalRecord(address patient, string calldata ipfsHash, string calldata description) 
        external 
        onlyAuthorizedDoctor(patient) 
    {
        patientRecords[patient].push(Record({
            ipfsHash: ipfsHash,
            timestamp: block.timestamp,
            doctor: msg.sender,
            description: description
        }));
        emit RecordAdded(patient, msg.sender, ipfsHash);
    }

    function addPatientRecord(string calldata ipfsHash, string calldata description) external {
        patientRecords[msg.sender].push(Record({
            ipfsHash: ipfsHash,
            timestamp: block.timestamp,
            doctor: msg.sender, // They are adding it themselves
            description: description
        }));
        emit RecordAdded(msg.sender, msg.sender, ipfsHash);
    }

    function getPatientRecords() external view returns (Record[] memory) {
        return patientRecords[msg.sender];
    }

    function getRecordsByDoctor(address patient) external view onlyAuthorizedDoctor(patient) returns (Record[] memory) {
        return patientRecords[patient];
    }
}
