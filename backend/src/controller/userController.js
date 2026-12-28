const userModel = require("../models/userModel");
const { uploadFile } = require("../services/storage.service");
const { isValidObjectId } = require("../utils/accessControl");

// 1. Profile Picture Update Controller
const updateProfile = async (req, res) => {
  try {
    const file = req.file;
    if (!file) {
      return res.status(400).json({ message: "Please select an image file" });
    }

    // File ko ImageKit par upload karein (direct buffer pass kar ke memory bachat)
    const result = await uploadFile(
      file.buffer,
      file.originalname || "avatar.jpg",
      "/studyBuddy/avatars"
    );

    // Database me user ka profile image update karnay kay liye
    const userId = req.user.id || req.user._id;
    const updatedUser = await userModel
      .findByIdAndUpdate(
        userId,
        { profileImage: result.url },
        { returnDocument: "after" }
      )
      .select("-password");

    res.status(200).json({
      message: "Profile updated successfully",
      user: updatedUser,
    });
  } catch (err) {
    console.error("Update Profile Error:", err);
    res.status(500).json({ message: "Failed to update profile", error: err.message });
  }
};

// 2. Delete User Controller (User can delete own account, or Admin can delete any)
const deleteUser = async (req, res) => {
  try {
    const targetId = req.params.id;
    if (!isValidObjectId(targetId)) {
      return res.status(400).json({ message: "Invalid user ID" });
    }

    const requesterId = String(req.user.id || req.user._id);
    if (requesterId !== String(targetId) && req.user.role !== "admin") {
      return res.status(403).json({ message: "You can only delete your own account" });
    }

    const deletedUser = await userModel.findByIdAndDelete(targetId).select("-password").lean();
    if (!deletedUser) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json({
      message: "Account deleted successfully",
      user: {
        id: deletedUser._id,
        name: deletedUser.name,
        email: deletedUser.email,
      },
    });
  } catch (err) {
    console.error("Delete User Error:", err);
    res.status(500).json({ message: "Internal server error" });
  }
};

// 3. Update Name Controller
const updateName = async (req, res) => {
  try {
    const { name } = req.body;
    if (!name) {
      return res.status(400).json({ message: "Name is required" });
    }

    // Check karein ke is naam ka koi aur user to nahi
    const nameExist = await userModel.findOne({
      name,
      _id: { $ne: req.user.id },
    })
      .select("_id")
      .lean();
    if (nameExist) {
      return res.status(400).json({ message: "User already exists with this name" });
    }

    // For Name Update
    const updatedUser = await userModel
      .findByIdAndUpdate(req.user.id, { name }, { returnDocument: "after" })
      .select("-password")
      .lean();

    res.status(200).json({
      message: "Name updated successfully",
      user: updatedUser,
    });
  } catch (err) {
    res.status(500).json({ message: "Internal server Error 500" });
  }
};

module.exports = {
  updateProfile,
  deleteUser,
  updateName,
};
