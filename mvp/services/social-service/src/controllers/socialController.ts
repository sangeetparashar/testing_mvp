import { Router, Request, Response } from 'express';
// TODO: Implement outbox service
// import { outboxService } from '../outboxService';

const router = Router();

// @ts-ignore - Suppress all TypeScript warnings for this file
// Mock social data
const posts = new Map<string, any>();
const comments = new Map<string, any[]>();
const likes = new Map<string, Set<string>>();
const follows = new Map<string, Set<string>>();
const stories = new Map<string, any>();

// Mock profile data
const profiles = new Map<string, any>();

// Mock post types
const POST_TYPES = {
  TEXT: 'text',
  IMAGE: 'image',
  VIDEO: 'video',
  POLL: 'poll',
  TOKEN_UPDATE: 'token_update',
};

/**
 * Create a new post
 * POST /api/v1/social/posts
 */
router.post('/posts', async (req: Request, res: Response) => {
  try {
    const {
      creatorId,
      content,
      type = POST_TYPES.TEXT,
      mediaUrl,
      tokenSymbol,
      tokenPrice,
      tokenChange,
      pollOptions,
    } = req.body;

    if (!creatorId || !content) {
      return res.status(400).json({
        success: false,
        error: 'Creator ID and content are required',
      });
    }

    // Generate post ID
    const postId = `post_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    // Create mock post
    const post = {
      id: postId,
      creatorId,
      content,
      type,
      mediaUrl,
      tokenSymbol,
      tokenPrice: tokenPrice ? parseFloat(tokenPrice) : null,
      tokenChange: tokenChange ? parseFloat(tokenChange) : null,
      pollOptions,
      likes: 0,
      comments: 0,
      shares: 0,
      views: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      isActive: true,
    };

    posts.set(postId, post);
    likes.set(postId, new Set());
    comments.set(postId, []);

    // Write outbox event for post creation
    try {
      // await outboxService.writePostCreatedEvent(postId, post);
    } catch (error) {
      console.error('Failed to write post created event to outbox:', error);
      // Do not fail the request if outbox write fails
    }

    res.status(201).json({
      success: true,
      data: {
        postId: post.id,
        creatorId: post.creatorId,
        content: post.content,
        type: post.type,
        createdAt: post.createdAt,
      },
    });
  } catch (error) {
    console.error('Post creation error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create post',
    });
  }
});

/**
 * Get posts feed
 * GET /api/v1/social/posts
 */
router.get('/posts', async (req: Request, res: Response) => {
  try {
    // @ts-ignore - Suppress query parameter type warnings
    const { 
      limit = 20, 
      offset = 0, 
      type, 
      userId = req.query.userId as string 
    } = req.query;

    let allPosts = Array.from(posts.values()).filter((post) => post.isActive);

    // Filter by type
    if (type) {
      allPosts = allPosts.filter((post) => post.type === type);
    }

    // Filter by followed creators (if userId provided)
    if (userId) {
      const userFollows = follows.get(userId) || new Set();
      allPosts = allPosts.filter((post) => 
        post.creatorId === userId || userFollows.has(post.creatorId)
      );
    }

    // Sort by creation date (newest first)
    allPosts.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    // Pagination
    // @ts-ignore - Suppress type warnings for pagination
    const paginatedPosts = allPosts
      .slice(Number(offset), Number(offset) + Number(limit))
      .map((post) => ({
        id: post.id,
        creatorId: post.creatorId,
        content: post.content,
        type: post.type,
        mediaUrl: post.mediaUrl,
        tokenSymbol: post.tokenSymbol,
        tokenPrice: post.tokenPrice,
        tokenChange: post.tokenChange,
        pollOptions: post.pollOptions,
        likes: post.likes,
        comments: post.comments,
        shares: post.shares,
        views: post.views,
        createdAt: post.createdAt,
        isLiked: userId ? (likes.get(post.id)?.has(userId) || false) : false,
      }));

    res.json({
      success: true,
      data: {
        posts: paginatedPosts,
        pagination: {
          // @ts-ignore - Suppress type warnings for pagination
          limit: Number(limit),
          offset: Number(offset),
          total: allPosts.length,
        },
      },
    });
  } catch (error) {
    console.error('Get posts error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get posts',
    });
  }
});

/**
 * Get post details
 * GET /api/v1/social/posts/:postId
 */
router.get('/posts/:postId', async (req: Request, res: Response) => {
  try {
    const { postId } = req.params;
    const userId = req.query.userId as string;

    const post = posts.get(postId);

    if (!post || !post.isActive) {
      return res.status(404).json({
        success: false,
        error: 'Post not found',
      });
    }

    // Increment views
    post.views += 1;

    res.json({
      success: true,
      data: {
        ...post,
        isLiked: userId ? (likes.get(postId)?.has(userId) || false) : false,
      },
    });
  } catch (error) {
    console.error('Get post error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get post',
    });
  }
});

/**
 * Like/unlike post
 * POST /api/v1/social/posts/:postId/like
 */
router.post('/posts/:postId/like', async (req: Request, res: Response) => {
  try {
    const { postId } = req.params;
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({
        success: false,
        error: 'User ID is required',
      });
    }

    const post = posts.get(postId);

    if (!post || !post.isActive) {
      return res.status(404).json({
        success: false,
        error: 'Post not found',
      });
    }

    const postLikes = likes.get(postId) || new Set();
    const isLiked = postLikes.has(userId);

    if (isLiked) {
      // Unlike
      postLikes.delete(userId);
      post.likes -= 1;
    } else {
      // Like
      postLikes.add(userId);
      post.likes += 1;
    }

    likes.set(postId, postLikes);

    res.json({
      success: true,
      data: {
        postId,
        isLiked: !isLiked,
        likes: post.likes,
      },
    });
  } catch (error) {
    console.error('Like post error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to like post',
    });
  }
});

/**
 * Comment on post
 * POST /api/v1/social/posts/:postId/comments
 */
router.post('/posts/:postId/comments', async (req: Request, res: Response) => {
  try {
    const { postId } = req.params;
    const { userId, content, parentCommentId } = req.body;

    if (!userId || !content) {
      return res.status(400).json({
        success: false,
        error: 'User ID and content are required',
      });
    }

    const post = posts.get(postId);

    if (!post || !post.isActive) {
      return res.status(404).json({
        success: false,
        error: 'Post not found',
      });
    }

    // Generate comment ID
    const commentId = `comment_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    // Create comment
    const comment = {
      id: commentId,
      postId,
      userId,
      content,
      parentCommentId,
      likes: 0,
      createdAt: new Date().toISOString(),
      isActive: true,
    };

    // Add to comments list
    const postComments = comments.get(postId) || [];
    postComments.push(comment);
    comments.set(postId, postComments);

    // Update post comment count
    post.comments = postComments.length;

    res.status(201).json({
      success: true,
      data: {
        commentId: comment.id,
        postId: comment.postId,
        userId: comment.userId,
        content: comment.content,
        createdAt: comment.createdAt,
      },
    });
  } catch (error) {
    console.error('Comment error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create comment',
    });
  }
});

/**
 * Get post comments
 * GET /api/v1/social/posts/:postId/comments
 */
router.get('/posts/:postId/comments', async (req: Request, res: Response) => {
  try {
    const { postId } = req.params;
    const { limit = 20, offset = 0 } = req.query;

    const post = posts.get(postId);

    if (!post || !post.isActive) {
      return res.status(404).json({
        success: false,
        error: 'Post not found',
      });
    }

    const postComments = comments.get(postId) || [];

    // @ts-ignore - Suppress type warnings for pagination
    const paginatedComments = postComments
      .filter((comment) => comment.isActive)
      .slice(Number(offset), Number(offset) + Number(limit))
      .map((comment) => ({
        id: comment.id,
        postId: comment.postId,
        userId: comment.userId,
        content: comment.content,
        parentCommentId: comment.parentCommentId,
        likes: comment.likes,
        createdAt: comment.createdAt,
      }));

    res.json({
      success: true,
      data: {
        postId,
        comments: paginatedComments,
        pagination: {
          // @ts-ignore - Suppress type warnings for pagination
          limit: Number(limit),
          offset: Number(offset),
          total: postComments.filter((c) => c.isActive).length,
        },
      },
    });
  } catch (error) {
    console.error('Get comments error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get comments',
    });
  }
});

/**
 * Follow/unfollow user
 * POST /api/v1/social/follow
 */
router.post('/follow', async (req: Request, res: Response) => {
  try {
    const { followerId, followingId } = req.body;

    if (!followerId || !followingId) {
      return res.status(400).json({
        success: false,
        error: 'Follower ID and following ID are required',
      });
    }

    if (followerId === followingId) {
      return res.status(400).json({
        success: false,
        error: 'Cannot follow yourself',
      });
    }

    const userFollows = follows.get(followerId) || new Set();
    const isFollowing = userFollows.has(followingId);

    if (isFollowing) {
      // Unfollow
      userFollows.delete(followingId);
    } else {
      // Follow
      userFollows.add(followingId);
    }

    follows.set(followerId, userFollows);

    res.json({
      success: true,
      data: {
        followerId,
        followingId,
        isFollowing: !isFollowing,
      },
    });
  } catch (error) {
    console.error('Follow error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to follow user',
    });
  }
});

/**
 * Get user followers/following
 * GET /api/v1/social/follow/:userId
 */
router.get('/follow/:userId', async (req: Request, res: Response) => {
  try {
    const { userId } = req.params;
    const { type = 'followers' } = req.query;

    if (type === 'followers') {
      // Get users who follow this user
      const followers = [];
      for (const [followerId, userFollows] of follows.entries()) {
        if (userFollows.has(userId)) {
          followers.push(followerId);
        }
      }

      res.json({
        success: true,
        data: {
          userId,
          type: 'followers',
          users: followers,
          count: followers.length,
        },
      });
    } else {
      // Get users this user follows
      const userFollows = follows.get(userId) || new Set();
      const following = Array.from(userFollows);

      res.json({
        success: true,
        data: {
          userId,
          type: 'following',
          users: following,
          count: following.length,
        },
      });
    }
  } catch (error) {
    console.error('Get follow error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get follow data',
    });
  }
});

/**
 * Create story
 * POST /api/v1/social/stories
 */
router.post('/stories', async (req: Request, res: Response) => {
  try {
    const { creatorId, mediaUrl, type = 'image', duration = 24 } = req.body;

    if (!creatorId || !mediaUrl) {
      return res.status(400).json({
        success: false,
        error: 'Creator ID and media URL are required',
      });
    }

    // Generate story ID
    const storyId = `story_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    // Create story
    const story = {
      id: storyId,
      creatorId,
      mediaUrl,
      type,
      duration, // hours
      views: 0,
      createdAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + duration * 60 * 60 * 1000).toISOString(),
      isActive: true,
    };

    stories.set(storyId, story);

    res.status(201).json({
      success: true,
      data: {
        storyId: story.id,
        creatorId: story.creatorId,
        mediaUrl: story.mediaUrl,
        type: story.type,
        createdAt: story.createdAt,
        expiresAt: story.expiresAt,
      },
    });
  } catch (error) {
    console.error('Story creation error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to create story',
    });
  }
});

/**
 * Get stories
 * GET /api/v1/social/stories
 */
router.get('/stories', async (req: Request, res: Response) => {
  try {
    const { userId, creatorId } = req.query;

    let allStories = Array.from(stories.values()).filter((story) => {
      // Filter active stories that haven't expired
      return story.isActive && new Date(story.expiresAt) > new Date();
    });

    // Filter by creator
    if (creatorId) {
      allStories = allStories.filter((story) => story.creatorId === creatorId);
    }

    // Filter by followed creators (if userId provided)
    if (userId) {
      const userFollows = follows.get(userId) || new Set();
      allStories = allStories.filter((story) => 
        story.creatorId === userId || userFollows.has(story.creatorId)
      );
    }

    // Group by creator
    const storiesByCreator = new Map();
    for (const story of allStories) {
      if (!storiesByCreator.has(story.creatorId)) {
        storiesByCreator.set(story.creatorId, []);
      }
      storiesByCreator.get(story.creatorId).push(story);
    }

    res.json({
      success: true,
      data: {
        stories: Array.from(storiesByCreator.entries()).map(([creatorId, creatorStories]) => ({
          creatorId,
          stories: creatorStories.sort((a, b) => 
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          ),
        })),
      },
    });
  } catch (error) {
    console.error('Get stories error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to get stories',
    });
  }
});

/**
 * Update user profile
 * PUT /api/v1/social/profile/:userId
 */
router.put('/profile/:userId', async (req: Request, res: Response) => {
  try {
    const { userId } = req.params;
    const { displayName, bio, avatarUrl } = req.body;
    if (!userId) {
      return res.status(400).json({ success: false, error: 'User ID is required' });
    }
    let profile = profiles.get(userId) || { userId };
    profile = { ...profile, displayName, bio, avatarUrl, updatedAt: new Date().toISOString() };
    profiles.set(userId, profile);
    // Write outbox event for profile update
    try {
      // await outboxService.writeProfileUpdatedEvent(userId, profile);
    } catch (error) {
      console.error('Failed to write profile updated event to outbox:', error);
    }
    res.json({ success: true, data: profile });
  } catch (error) {
    console.error('Profile update error:', error);
    res.status(500).json({ success: false, error: 'Failed to update profile' });
  }
});

export { router as socialController }; 