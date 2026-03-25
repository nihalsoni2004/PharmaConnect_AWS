/**
 * COMPREHENSIVE FIX SCRIPT
 * This script will:
 * 1. Add missing fields (verificationStatus, drugLicenseUrl, etc.) to all Agency and Shop records
 * 2. Set existing users as "approved" so they can login
 * 3. Display all current data for verification
 */

const { DynamoDBClient, ListTablesCommand } = require("@aws-sdk/client-dynamodb");
const { DynamoDBDocumentClient, ScanCommand, UpdateCommand } = require("@aws-sdk/lib-dynamodb");

const client = new DynamoDBClient({ region: "ap-south-1" });
const docClient = DynamoDBDocumentClient.from(client);

// Table names - will be auto-detected
let AGENCY_TABLE = "";
let SHOP_TABLE = "";

async function findTables() {
  console.log("🔍 Finding DynamoDB tables...\n");
  
  const result = await client.send(new ListTablesCommand({}));
  
  AGENCY_TABLE = result.TableNames.find(name => name.includes("Agency")) || "";
  SHOP_TABLE = result.TableNames.find(name => name.includes("Shop") && !name.includes("Medicine")) || "";
  
  if (!AGENCY_TABLE || !SHOP_TABLE) {
    console.error("❌ Could not find Agency or Shop tables!");
    console.log("Available tables:", result.TableNames);
    process.exit(1);
  }
  
  console.log(`✅ Found Agency table: ${AGENCY_TABLE}`);
  console.log(`✅ Found Shop table: ${SHOP_TABLE}\n`);
}

async function getAllItems(tableName) {
  const items = [];
  let lastKey = undefined;
  
  do {
    const result = await docClient.send(new ScanCommand({
      TableName: tableName,
      ExclusiveStartKey: lastKey
    }));
    
    items.push(...(result.Items || []));
    lastKey = result.LastEvaluatedKey;
  } while (lastKey);
  
  return items;
}

async function updateItemWithMissingFields(tableName, item, setApproved = false) {
  const updateExpressions = [];
  const expressionNames = {};
  const expressionValues = {};
  
  // Add verificationStatus if missing or if we want to set approved
  if (!item.verificationStatus || setApproved) {
    updateExpressions.push("#vs = :vs");
    expressionNames["#vs"] = "verificationStatus";
    expressionValues[":vs"] = setApproved ? "approved" : (item.verificationStatus || "pending");
  }
  
  // Add document URL fields if missing
  if (item.drugLicenseUrl === undefined) {
    updateExpressions.push("#dlu = :dlu");
    expressionNames["#dlu"] = "drugLicenseUrl";
    expressionValues[":dlu"] = "";
  }
  
  if (item.pharmacistCertificateUrl === undefined) {
    updateExpressions.push("#pcu = :pcu");
    expressionNames["#pcu"] = "pharmacistCertificateUrl";
    expressionValues[":pcu"] = "";
  }
  
  if (item.panCardUrl === undefined) {
    updateExpressions.push("#panUrl = :panUrl");
    expressionNames["#panUrl"] = "panCardUrl";
    expressionValues[":panUrl"] = "";
  }
  
  if (item.verifiedAt === undefined) {
    updateExpressions.push("#va = :va");
    expressionNames["#va"] = "verifiedAt";
    expressionValues[":va"] = null;
  }
  
  if (item.verifiedBy === undefined) {
    updateExpressions.push("#vb = :vb");
    expressionNames["#vb"] = "verifiedBy";
    expressionValues[":vb"] = null;
  }
  
  if (updateExpressions.length === 0) {
    return false; // Nothing to update
  }
  
  await docClient.send(new UpdateCommand({
    TableName: tableName,
    Key: { id: item.id },
    UpdateExpression: `SET ${updateExpressions.join(", ")}`,
    ExpressionAttributeNames: expressionNames,
    ExpressionAttributeValues: expressionValues
  }));
  
  return true;
}

async function processTable(tableName, entityType) {
  console.log(`\n📋 Processing ${entityType} table: ${tableName}`);
  console.log("=".repeat(60));
  
  const items = await getAllItems(tableName);
  console.log(`Found ${items.length} ${entityType} records\n`);
  
  if (items.length === 0) {
    console.log(`No ${entityType} records found.`);
    return;
  }
  
  for (const item of items) {
    const name = item.agencyName || item.shopName || "Unknown";
    const email = item.email || "No email";
    const currentStatus = item.verificationStatus || "NOT SET";
    
    console.log(`\n📍 ${entityType}: ${name}`);
    console.log(`   Email: ${email}`);
    console.log(`   ID: ${item.id}`);
    console.log(`   Current Status: ${currentStatus}`);
    console.log(`   Has drugLicenseUrl: ${item.drugLicenseUrl !== undefined}`);
    console.log(`   Has verificationStatus: ${item.verificationStatus !== undefined}`);
    
    // Update with missing fields and set to approved
    const updated = await updateItemWithMissingFields(tableName, item, true);
    
    if (updated) {
      console.log(`   ✅ Updated! Status set to: approved`);
    } else {
      console.log(`   ℹ️ No updates needed`);
    }
  }
}

async function displaySummary() {
  console.log("\n\n" + "=".repeat(60));
  console.log("📊 FINAL SUMMARY");
  console.log("=".repeat(60));
  
  const agencies = await getAllItems(AGENCY_TABLE);
  const shops = await getAllItems(SHOP_TABLE);
  
  console.log(`\n✅ Total Agencies: ${agencies.length}`);
  agencies.forEach(a => {
    console.log(`   - ${a.agencyName} (${a.email}) - Status: ${a.verificationStatus || 'pending'}`);
  });
  
  console.log(`\n✅ Total Shops: ${shops.length}`);
  shops.forEach(s => {
    console.log(`   - ${s.shopName} (${s.email}) - Status: ${s.verificationStatus || 'pending'}`);
  });
}

async function main() {
  console.log("🚀 COMPREHENSIVE FIX SCRIPT");
  console.log("=".repeat(60));
  console.log("This will add missing fields and set all users as APPROVED\n");
  
  try {
    await findTables();
    
    await processTable(AGENCY_TABLE, "Agency");
    await processTable(SHOP_TABLE, "Shop");
    
    await displaySummary();
    
    console.log("\n\n✅ ALL DONE!");
    console.log("=".repeat(60));
    console.log("Next steps:");
    console.log("1. Existing users should now be able to login");
    console.log("2. New registrations will have 'pending' status");
    console.log("3. Super admin can now verify/reject new users");
    console.log("=".repeat(60));
    
  } catch (error) {
    console.error("\n❌ Error:", error.message);
    console.error(error);
    process.exit(1);
  }
}

main();
