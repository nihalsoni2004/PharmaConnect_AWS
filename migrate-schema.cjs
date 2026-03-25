// Migration script to add new fields to existing Agency and Shop records
const { DynamoDBClient } = require("@aws-sdk/client-dynamodb");
const { DynamoDBDocumentClient, ScanCommand, UpdateCommand } = require("@aws-sdk/lib-dynamodb");

const client = new DynamoDBClient({ region: "ap-south-1" });
const docClient = DynamoDBDocumentClient.from(client);

// Get table names from command line arguments
const AGENCY_TABLE = process.argv[2] || "Agency-xxxxx-dev";
const SHOP_TABLE = process.argv[3] || "Shop-xxxxx-dev";

async function migrateTable(tableName, type) {
  console.log(`\n🔄 Migrating ${type} table: ${tableName}`);
  
  try {
    // Scan all items
    const scanResult = await docClient.send(new ScanCommand({
      TableName: tableName
    }));
    
    console.log(`Found ${scanResult.Items.length} ${type} records`);
    
    // Update each item
    for (const item of scanResult.Items) {
      console.log(`  Updating ${type}: ${item.email || item.id}`);
      
      await docClient.send(new UpdateCommand({
        TableName: tableName,
        Key: { id: item.id },
        UpdateExpression: "SET #vs = if_not_exists(#vs, :vs), #dlu = if_not_exists(#dlu, :null), #pcu = if_not_exists(#pcu, :null), #panu = if_not_exists(#panu, :null)",
        ExpressionAttributeNames: {
          "#vs": "verificationStatus",
          "#dlu": "drugLicenseUrl",
          "#pcu": "pharmacistCertificateUrl",
          "#panu": "panCardUrl"
        },
        ExpressionAttributeValues: {
          ":vs": "pending",
          ":null": null
        }
      }));
    }
    
    console.log(`✅ ${type} migration complete!`);
  } catch (error) {
    console.error(`❌ Error migrating ${type}:`, error.message);
  }
}

async function main() {
  console.log("🚀 Starting schema migration...");
  console.log("\n⚠️  IMPORTANT: Update table names in the script before running!");
  console.log("   Check AWS DynamoDB console for exact table names.\n");
  
  await migrateTable(AGENCY_TABLE, "Agency");
  await migrateTable(SHOP_TABLE, "Shop");
  
  console.log("\n✅ Migration complete! Now run: amplify push");
}

main();
