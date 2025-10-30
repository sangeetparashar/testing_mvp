// Momento App - MongoDB Collections Schema
// This file contains all the MongoDB collections for social data

// posts collection
db.createCollection("posts", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["creatorId", "type", "mediaUrl", "status"],
      properties: {
        creatorId: {
          bsonType: "string",
          description: "UUID - References PostgreSQL creators.id"
        },
        type: {
          enum: ["image", "video", "story"],
          description: "Type of post content"
        },
        mediaUrl: {
          bsonType: "string",
          description: "URL to the media content"
        },
        caption: {
          bsonType: "string",
          description: "Post caption text"
        },
        location: {
          bsonType: "object",
          properties: {
            type: { bsonType: "string" },
            coordinates: { 
              bsonType: "array",
              items: { bsonType: "number" }
            }
          }
        },
        tags: {
          bsonType: "array",
          items: { bsonType: "string" }
        },
        metadata: {
          bsonType: "object",
          properties: {
            duration: { bsonType: "number" },
            dimensions: {
              bsonType: "object",
              properties: {
                width: { bsonType: "number" },
                height: { bsonType: "number" }
              }
            }
          }
        },
        status: {
          enum: ["active", "archived", "deleted"],
          description: "Post status"
        },
        createdAt: { bsonType: "date" },
        updatedAt: { bsonType: "date" }
      }
    }
  }
});

// stories collection
db.createCollection("stories", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["creatorId", "mediaUrl", "type", "expiresAt"],
      properties: {
        creatorId: {
          bsonType: "string",
          description: "UUID - References PostgreSQL creators.id"
        },
        mediaUrl: {
          bsonType: "string",
          description: "URL to the story media"
        },
        caption: {
          bsonType: "string",
          description: "Story caption text"
        },
        duration: {
          bsonType: "number",
          description: "Duration in seconds"
        },
        type: {
          enum: ["image", "video"],
          description: "Type of story content"
        },
        expiresAt: {
          bsonType: "date",
          description: "24 hours from creation"
        },
        views: {
          bsonType: "array",
          items: { bsonType: "string" },
          description: "Array of user IDs who viewed"
        },
        createdAt: { bsonType: "date" }
      }
    }
  }
});

// comments collection
db.createCollection("comments", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["postId", "userId", "content"],
      properties: {
        postId: {
          bsonType: "objectId",
          description: "References posts._id"
        },
        userId: {
          bsonType: "string",
          description: "UUID - References PostgreSQL users.id"
        },
        content: {
          bsonType: "string",
          description: "Comment text content"
        },
        parentCommentId: {
          bsonType: "objectId",
          description: "For replies - references comments._id"
        },
        likes: {
          bsonType: "array",
          items: { bsonType: "string" },
          description: "Array of user IDs who liked"
        },
        createdAt: { bsonType: "date" },
        updatedAt: { bsonType: "date" }
      }
    }
  }
});

// likes collection
db.createCollection("likes", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["userId", "postId"],
      properties: {
        userId: {
          bsonType: "string",
          description: "UUID - References PostgreSQL users.id"
        },
        postId: {
          bsonType: "objectId",
          description: "References posts._id"
        },
        createdAt: { bsonType: "date" }
      }
    }
  }
});

// follows collection
db.createCollection("follows", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["followerId", "followingId"],
      properties: {
        followerId: {
          bsonType: "string",
          description: "UUID - References PostgreSQL users.id"
        },
        followingId: {
          bsonType: "string",
          description: "UUID - References PostgreSQL creators.id"
        },
        createdAt: { bsonType: "date" }
      }
    }
  }
});

// activity_feeds collection
db.createCollection("activity_feeds", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["userId", "activityType", "actorId"],
      properties: {
        userId: {
          bsonType: "string",
          description: "UUID - References PostgreSQL users.id"
        },
        activityType: {
          enum: ["post", "story", "trade", "follow"],
          description: "Type of activity"
        },
        actorId: {
          bsonType: "string",
          description: "UUID - User/Creator who performed the action"
        },
        targetId: {
          bsonType: "objectId",
          description: "Post, Story, or other entity"
        },
        metadata: {
          bsonType: "object",
          properties: {
            tokenSymbol: { bsonType: "string" },
            amount: { bsonType: "number" },
            price: { bsonType: "number" }
          }
        },
        createdAt: { bsonType: "date" }
      }
    }
  }
});

// Create indexes for optimal performance

// posts indexes
db.posts.createIndex({ "creatorId": 1 });
db.posts.createIndex({ "createdAt": -1 });
db.posts.createIndex({ "status": 1 });
db.posts.createIndex({ "tags": 1 });

// stories indexes
db.stories.createIndex({ "creatorId": 1 });
db.stories.createIndex({ "expiresAt": 1 });
db.stories.createIndex({ "createdAt": -1 });

// comments indexes
db.comments.createIndex({ "postId": 1 });
db.comments.createIndex({ "userId": 1 });
db.comments.createIndex({ "parentCommentId": 1 });
db.comments.createIndex({ "createdAt": -1 });

// likes indexes
db.likes.createIndex({ "userId": 1 });
db.likes.createIndex({ "postId": 1 });
db.likes.createIndex({ "createdAt": -1 });

// follows indexes
db.follows.createIndex({ "followerId": 1 });
db.follows.createIndex({ "followingId": 1 });
db.follows.createIndex({ "createdAt": -1 });

// activity_feeds indexes
db.activity_feeds.createIndex({ "userId": 1 });
db.activity_feeds.createIndex({ "createdAt": -1 });
db.activity_feeds.createIndex({ "activityType": 1 });

// Compound indexes for common queries
db.posts.createIndex({ "creatorId": 1, "createdAt": -1 });
db.stories.createIndex({ "creatorId": 1, "expiresAt": 1 });
db.activity_feeds.createIndex({ "userId": 1, "createdAt": -1 });

// Text search indexes
db.posts.createIndex({ "caption": "text" });
db.comments.createIndex({ "content": "text" });

console.log("MongoDB collections and indexes created successfully!"); 