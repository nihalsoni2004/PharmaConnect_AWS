/**
 * Verification API Lambda Handler
 * This handles verification status checks and updates for agencies and shops
 * Deploy this as an AWS Lambda function with API Gateway
 */

const { DynamoDBClient } = require("@aws-sdk/client-dynamodb");
const { DynamoDBDocumentClient, GetCommand, UpdateCommand, ScanCommand } = require("@aws-sdk/lib-dynamodb");

const client = new DynamoDBClient({ region: "ap-south-1" });
const docClient = DynamoDBDocumentClient.from(client);

const AGENCY_TABLE = process.env.AGENCY_TABLE || "Agency-rg4fm5n5rzfu7dislaivprahui-dev";
const SHOP_TABLE = process.env.SHOP_TABLE || "Shop-rg4fm5n5rzfu7dislaivprahui-dev";

const headers = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "Content-Type,Authorization",
  "Access-Control-Allow-Methods": "GET,POST,PUT,DELETE,OPTIONS",
  "Content-Type": "application/json"
};

exports.handler = async (event) => {
  console.log("Event:", JSON.stringify(event));
  
  // Handle CORS preflight
  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 200, headers, body: "" };
  }
  
  try {
    const path = event.path || event.rawPath;
    const method = event.httpMethod || event.requestContext?.http?.method;
    const body = event.body ? JSON.parse(event.body) : {};
    const queryParams = event.queryStringParameters || {};
    
    // GET /verification/status?type=agency&email=xxx
    if (method === "GET" && path.includes("/status")) {
      const { type, email, id } = queryParams;
      const table = type === "agency" ? AGENCY_TABLE : SHOP_TABLE;
      
      let item;
      if (id) {
        // Get by ID
        const result = await docClient.send(new GetCommand({
          TableName: table,
          Key: { id }
        }));
        item = result.Item;
      } else if (email) {
        // Scan by email
        const result = await docClient.send(new ScanCommand({
          TableName: table,
          FilterExpression: "email = :email",
          ExpressionAttributeValues: { ":email": email }
        }));
        item = result.Items?.[0];
      }
      
      if (!item) {
        return {
          statusCode: 404,
          headers,
          body: JSON.stringify({ error: "Not found" })
        };
      }
      
      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({
          id: item.id,
          verificationStatus: item.verificationStatus || "pending",
          drugLicenseUrl: item.drugLicenseUrl || "",
          pharmacistCertificateUrl: item.pharmacistCertificateUrl || "",
          panCardUrl: item.panCardUrl || "",
          verifiedAt: item.verifiedAt,
          verifiedBy: item.verifiedBy
        })
      };
    }
    
    // POST /verification/approve
    if (method === "POST" && path.includes("/approve")) {
      const { type, id, adminEmail } = body;
      const table = type === "agency" ? AGENCY_TABLE : SHOP_TABLE;
      
      await docClient.send(new UpdateCommand({
        TableName: table,
        Key: { id },
        UpdateExpression: "SET verificationStatus = :status, verifiedAt = :at, verifiedBy = :by",
        ExpressionAttributeValues: {
          ":status": "approved",
          ":at": new Date().toISOString(),
          ":by": adminEmail || "admin"
        }
      }));
      
      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({ success: true, message: "Approved successfully" })
      };
    }
    
    // POST /verification/reject
    if (method === "POST" && path.includes("/reject")) {
      const { type, id } = body;
      const table = type === "agency" ? AGENCY_TABLE : SHOP_TABLE;
      
      await docClient.send(new UpdateCommand({
        TableName: table,
        Key: { id },
        UpdateExpression: "SET verificationStatus = :status",
        ExpressionAttributeValues: {
          ":status": "rejected"
        }
      }));
      
      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({ success: true, message: "Rejected successfully" })
      };
    }
    
    // GET /all?type=agency
    if (method === "GET" && path.includes("/all")) {
      const { type } = queryParams;
      const table = type === "agency" ? AGENCY_TABLE : SHOP_TABLE;
      
      const result = await docClient.send(new ScanCommand({
        TableName: table
      }));
      
      return {
        statusCode: 200,
        headers,
        body: JSON.stringify(result.Items || [])
      };
    }
    
    // POST /update-docs - Update document URLs for an entity
    if (method === "POST" && path.includes("/update-docs")) {
      const { type, id, drugLicenseUrl, pharmacistCertificateUrl, panCardUrl } = body;
      const table = type === "agency" ? AGENCY_TABLE : SHOP_TABLE;
      
      const updates = [];
      const values = {};
      
      if (drugLicenseUrl !== undefined) {
        updates.push("drugLicenseUrl = :dlu");
        values[":dlu"] = drugLicenseUrl;
      }
      if (pharmacistCertificateUrl !== undefined) {
        updates.push("pharmacistCertificateUrl = :pcu");
        values[":pcu"] = pharmacistCertificateUrl;
      }
      if (panCardUrl !== undefined) {
        updates.push("panCardUrl = :pcu2");
        values[":pcu2"] = panCardUrl;
      }
      
      if (updates.length > 0) {
        await docClient.send(new UpdateCommand({
          TableName: table,
          Key: { id },
          UpdateExpression: `SET ${updates.join(", ")}`,
          ExpressionAttributeValues: values
        }));
      }
      
      return {
        statusCode: 200,
        headers,
        body: JSON.stringify({ success: true })
      };
    }
    
    return {
      statusCode: 404,
      headers,
      body: JSON.stringify({ error: "Route not found" })
    };
    
  } catch (error) {
    console.error("Error:", error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: error.message })
    };
  }
};
