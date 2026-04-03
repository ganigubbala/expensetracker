import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { PutCommand, DynamoDBDocumentClient } from "@aws-sdk/lib-dynamodb";

const client = new DynamoDBClient({ region: "ap-south-1" });
const docClient = DynamoDBDocumentClient.from(client);

const categories = [ 
    {
        "PK": "CATEGORY",
        "SK": "RENT",
        "label": "Rent"
    },
    {
        "PK": "CATEGORY",
        "SK": "FOOD",
        "label": "Food"
    },
    {
        "PK": "CATEGORY",
        "SK": "TRANSPORT",
        "label": "Transport"
    },
    {
        "PK": "CATEGORY",
        "SK": "SHOPPING",
        "label": "Shopping"
    },
    {
        "PK": "CATEGORY",
        "SK": "BILLS",
        "label": "Bills"
    },
    {
        "PK": "CATEGORY",
        "SK": "ENTERTAINMENT",
        "label": "Entertainment"
    },
    {
        "PK": "CATEGORY",
        "SK": "HEALTH",
        "label": "Health"
    },
    {
        "PK": "CATEGORY",
        "SK": "EDUCATION",
        "label": "Education"
    },
    {
        "PK": "CATEGORY",
        "SK": "OTHER",
        "label": "Other"
    }
];

const accounts = [
    {
        "PK": "ACCOUNT",
        "SK": "CASH",
        "label": "Cash"
    },
    {
        "PK": "ACCOUNT",
        "SK": "BANK",
        "label": "Bank"
    },
    {
        "PK": "ACCOUNT",
        "SK": "CREDIT_CARD",
        "label": "Credit Card"
    }
]

async function seed() {
    for (const category of categories) {
        await docClient.send(
            new PutCommand({
                TableName: "CatalogTable",
                Item: category
            })
        );
    }

    for (const account of accounts) {
        await docClient.send(
            new PutCommand({
                TableName: "CatalogTable",
                Item: account
            })
        );
    }

    console.log("Seed data inserted");
}

seed();