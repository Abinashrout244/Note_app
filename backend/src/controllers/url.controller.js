const crypto = require("crypto");
const { shortURL } = require("../models/url.model");
const validateOriginalUrl = require("../utils/validateOriginalUrl");

const generateShortCode = () => {
  return crypto.randomBytes(6).toString("hex");
};

const createShortUrl = async (req, res) => {
  try {
    const { originalUrl, title, customAlias, expiresAt } = req.body;
    const userId = req.getUser._id;
    if (
      typeof originalUrl !== "string" ||
      !originalUrl.trim() ||
      typeof title !== "string" ||
      !title.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Original URL and title are required",
      });
    }

    const validateUrl = validateOriginalUrl(originalUrl);

    if (!validateUrl.valid) {
      return res.status(400).json({
        success: false,
        message: validateUrl.message,
      });
    }

    let shortCode;

    if (customAlias !== undefined && customAlias !== null) {
      if (typeof customAlias !== "string") {
        return res.status(400).json({
          success: false,
          message: "Invalid custom alias",
        });
      }
      shortCode = customAlias.trim().toLowerCase();

      if (!shortCode) {
        shortCode = null;
      } else if (!/^[a-z0-9_-]{3,30}$/.test(shortCode)) {
        return res.status(400).json({
          success: false,
          message:
            "Alias must contain 3-30 letters, numbers, hyphens or underscores",
        });
      }
    }

    if (shortCode) {
      const existingURL = await shortURL.findOne({ shortCode });
      if (existingURL) {
        return res.status(409).json({
          success: false,
          message: "This custom alias is already taken",
        });
      }
    } else {
      let isUnique = false;

      while (!isUnique) {
        shortCode = generateShortCode();
        const existingUrl = await shortURL.findOne({ shortCode });

        if (!existingUrl) {
          isUnique = true;
        }
      }
    }

    let expiryDate = null;

    if (expiresAt !== undefined && expiresAt !== null && expiresAt !== "") {
      expiryDate = new Date(expiresAt);

      if (Number.isNaN(expiryDate.getTime()) || expiryDate <= new Date()) {
        return res.status(400).json({
          success: false,
          message: "Expiration date must be a valid future date",
        });
      }
    }

    const newUrl = await shortURL.create({
      userId,
      originalUrl: validateUrl.url,
      title: title.trim(),
      shortCode,
      expiresAt: expiryDate,
    });

    return res.status(201).json({
      success: true,
      message: "Short URL created successfully",
      data: newUrl,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "This short code is already taken. Please try again.",
      });
    }

    console.error("Create Short URL Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const redirectShortUrl = async (req, res) => {
  try {
    const { shortCode } = req.params;
    const currentDate = new Date();

    const urlData = await shortURL.findOneAndUpdate(
      {
        shortCode,
        isActive: true,
        $or: [
          {
            expiresAt: null,
          },
          {
            expiresAt: { $gt: currentDate },
          },
        ],
      },
      {
        $inc: { clicks: 1 },
      },
      {
        new: true,
      },
    );

    if (!urlData) {
      return res.status(404).send("Short URL not found or expired");
    }

    return res.redirect(302, urlData.originalUrl);
  } catch (error) {
    console.error("Redirect Short URL Error:", error);

    return res.status(500).send("Internal server error");
  }
};

const getAllShortUrls = async (req, res) => {
  try {
    // 1. Get authenticated user's ID
    const userId = req.getUser._id;

    // 2. Get pagination values from query parameters
    const page = req.query.page === undefined ? 1 : Number(req.query.page);

    const limit = req.query.limit === undefined ? 10 : Number(req.query.limit);

    // 3. Validate pagination
    if (
      !Number.isInteger(page) ||
      !Number.isInteger(limit) ||
      page < 1 ||
      limit < 1 ||
      limit > 100
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Invalid pagination values. Page must be positive and limit must be between 1 and 100.",
      });
    }

    // 4. Calculate how many documents to skip
    const skip = (page - 1) * limit;

    // 5. Fetch URLs and count total URLs simultaneously
    const [urls, totalURLs] = await Promise.all([
      shortURL.find({ userId }).sort({ createdAt: -1 }).skip(skip).limit(limit),

      shortURL.countDocuments({ userId }),
    ]);

    // 6. Calculate total pages
    const totalPages = Math.ceil(totalURLs / limit);

    // 7. Send response
    return res.status(200).json({
      success: true,
      message: "Short URLs fetched successfully",
      data: urls,
      pagination: {
        totalURLs,
        currentPage: page,
        limit,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
    });
  } catch (error) {
    console.error("Get All Short URLs Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const editShortUrl = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, originalUrl, isActive } = req.body;

    const userId = req.getUser._id;

    // Check whether at least one field is provided
    if (
      title === undefined &&
      originalUrl === undefined &&
      isActive === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide at least one field to update",
      });
    }

    // Validate title if provided
    if (title !== undefined) {
      if (typeof title !== "string" || !title.trim()) {
        return res.status(400).json({
          success: false,
          message: "Invalid title",
        });
      }
    }

    // Validate original URL if provided
    let validatedURL;

    if (originalUrl !== undefined) {
      const validateUrl = validateOriginalUrl(originalUrl);

      if (!validateUrl.valid) {
        return res.status(400).json({
          success: false,
          message: validateUrl.message,
        });
      }

      validatedURL = validateUrl.url;
    }

    // Validate status if provided
    if (isActive !== undefined && typeof isActive !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "isActive must be a boolean value",
      });
    }

    // Find URL belonging to logged-in user
    const existingUrl = await shortURL.findOne({
      _id: id,
      userId,
    });

    if (!existingUrl) {
      return res.status(404).json({
        success: false,
        message: "Short URL not found",
      });
    }

    // Update only provided fields
    if (title !== undefined) {
      existingUrl.title = title.trim();
    }

    if (originalUrl !== undefined) {
      existingUrl.originalUrl = validatedURL;
    }

    if (isActive !== undefined) {
      existingUrl.isActive = isActive;
    }

    await existingUrl.save();

    return res.status(200).json({
      success: true,
      message: "Short URL updated successfully",
      data: existingUrl,
    });
  } catch (error) {
    console.error("Edit Short URL Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const deleteShortUrl = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.getUser._id;

    // Find and delete URL belonging to logged-in user
    const deletedUrl = await shortURL.findOneAndDelete({
      _id: id,
      userId,
    });

    if (!deletedUrl) {
      return res.status(404).json({
        success: false,
        message: "Short URL not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Short URL deleted successfully",
      data: deletedUrl,
    });
  } catch (error) {
    console.error("Delete Short URL Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const getUrlAnalytics = async (req, res) => {
  try {
    const userId = req.getUser._id;
    const currentDate = new Date();

    const [
      totalURLs,
      activeURLs,
      inactiveURLs,
      expiredURLs,
      clickResult,
      topURLs,
    ] = await Promise.all([
      // Total URLs
      shortURL.countDocuments({ userId }),

      // Active and not expired
      shortURL.countDocuments({
        userId,
        isActive: true,
        $or: [{ expiresAt: null }, { expiresAt: { $gt: currentDate } }],
      }),

      // Inactive URLs
      shortURL.countDocuments({
        userId,
        isActive: false,
      }),

      // Expired URLs
      shortURL.countDocuments({
        userId,
        expiresAt: { $lte: currentDate },
      }),

      // Total clicks
      shortURL.aggregate([
        { $match: { userId } },
        {
          $group: {
            _id: null,
            totalClicks: { $sum: "$clicks" },
          },
        },
      ]),

      // Top 5 most-clicked URLs
      shortURL
        .find({ userId })
        .select("title originalUrl shortCode clicks isActive")
        .sort({ clicks: -1 })
        .limit(5),
    ]);

    const totalClicks = clickResult[0]?.totalClicks || 0;

    return res.status(200).json({
      success: true,
      message: "URL analytics fetched successfully",
      data: {
        totalURLs,
        totalClicks,
        activeURLs,
        inactiveURLs,
        expiredURLs,
        topURLs,
      },
    });
  } catch (error) {
    console.error("URL Analytics Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

module.exports = {
  createShortUrl,
  redirectShortUrl,
  getAllShortUrls,
  editShortUrl,
  deleteShortUrl,
  getUrlAnalytics,
};
