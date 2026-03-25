// Script to approve existing users and set their verification status
const { DynamoDBClient } = require("@aws-sdk/client-dynamodb");
const { DynamoDBDocumentClient, ScanCommand, UpdateCommand } = require("@aws-sdk/lib-dynamodb");

const client = new DynamoDBClient({ region: "ap-south-1" });
const docClient = DynamoDBDocumentClient.from(client);

// Table names - discovered from previous script
const AGENCY_TABLE = "Agency-rg4fm5n5rzfu7dislaivprahui-dev";
const SHOP_TABLE = "Shop-rg4fm5n5rzfu7dislaivprahui-dev";

async function approveAllExistingUsers() {
  console.log("🔄 Approving all existing users...\n");

  // Approve all agencies
  try {
    const agencyScan = await docClient.send(new ScanCommand({
      TableName: AGENCY_TABLE
    }));

    console.log(`Found ${agencyScan.Items?.length || 0} agencies`);
    
    for (const agency of agencyScan.Items || []) {
      console.log(`  Approving agency: ${agency.email} (${agency.agencyName})`);
      
      await docClient.send(new UpdateCommand({
        TableName: AGENCY_TABLE,
        Key: { id: agency.id },
        UpdateExpression: "SET verificationStatus = :status, verifiedAt = :at, verifiedBy = :by",
        ExpressionAttributeValues: {
          ":status": "approved",
          ":at": new Date().toISOString(),
          ":by": "admin-migration"
        }
      }));
    }
    console.log("✅ All agencies approved!");
  } catch (error) {
    console.error("❌ Error approving agencies:", error.message);
  }

  // Approve all shops
  try {
    const shopScan = await docClient.send(new ScanCommand({
      TableName: SHOP_TABLE
    }));

    console.log(`\nFound ${shopScan.Items?.length || 0} shops`);
    
    for (const shop of shopScan.Items || []) {
      console.log(`  Approving shop: ${shop.email} (${shop.shopName})`);
      
      await docClient.send(new UpdateCommand({
        TableName: SHOP_TABLE,
        Key: { id: shop.id },
        UpdateExpression: "SET verificationStatus = :status, verifiedAt = :at, verifiedBy = :by",
        ExpressionAttributeValues: {
          ":status": "approved",
          ":at": new Date().toISOString(),
          ":by": "admin-migration"
        }
      }));
    }
    console.log("✅ All shops approved!");
  } catch (error) {
    console.error("❌ Error approving shops:", error.message);
  }

  console.log("\n✅ Migration complete! Existing users can now login.");
}

approveAllExistingUsers();
