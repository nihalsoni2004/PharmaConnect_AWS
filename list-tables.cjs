const { DynamoDBClient, ListTablesCommand, DescribeTableCommand } = require("@aws-sdk/client-dynamodb");

const client = new DynamoDBClient({ region: "ap-south-1" });

async function listTables() {
  try {
    console.log("Fetching DynamoDB tables...\n");
    
    const result = await client.send(new ListTablesCommand({}));
    
    console.log("All tables:");
    result.TableNames.forEach(name => console.log(`  - ${name}`));
    
    console.log("\n\nFiltering Agency and Shop tables:");
    const agencyTables = result.TableNames.filter(name => name.includes("Agency"));
    const shopTables = result.TableNames.filter(name => name.includes("Shop"));
    
    console.log("\nAgency tables:");
    agencyTables.forEach(name => console.log(`  - ${name}`));
    
    console.log("\nShop tables:");
    shopTables.forEach(name => console.log(`  - ${name}`));
    
    if (agencyTables.length > 0 && shopTables.length > 0) {
      console.log("\n\n✅ Found tables! Use these names for migration:");
      console.log(`node migrate-schema.js "${agencyTables[0]}" "${shopTables[0]}"`);
    }
    
  } catch (error) {
    console.error("Error listing tables:", error.message);
    console.log("\nMake sure your AWS credentials are configured correctly.");
    console.log("Run: aws configure");
  }
}

listTables();
