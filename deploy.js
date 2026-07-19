const hre = require("hardhat");

async function main() {
  console.log("Starting deployment...");
  
  const Telemedicine = await hre.ethers.getContractFactory("Telemedicine");
  const telemedicine = await Telemedicine.deploy();

  await telemedicine.deployed();

  console.log("Telemedicine contract deployed to:", telemedicine.address);

  // Add the deployer as a doctor for testing if needed
  const [deployer] = await hre.ethers.getSigners();
  const tx = await telemedicine.addDoctor(deployer.address);
  await tx.wait();
  console.log(`Granted DOCTOR_ROLE to deployer testing: ${deployer.address}`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
