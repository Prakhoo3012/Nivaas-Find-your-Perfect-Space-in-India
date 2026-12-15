import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { User } from "../models/user.model.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { uploadOnCloudinary } from "../utils/cloudinary.js";
import { CONTACT_USER_FIELDS, SIGNUP_ROLES } from "../constants.js";
import Booking from "../models/booking.model.js";
import Property from "../models/property.model.js";
import jwt from "jsonwebtoken";

// Also stops objects such as {"$ne": null} from reaching a database query
const isFilled = (value) => typeof value === "string" && value.trim() !== "";

const generateAcessAndRefreshTokens = async (userId) => {
  try {
    const user = await User.findById(userId);
    const accessToken = user.generateAccessToken();
    const refreshToken = user.generateRefreshToken();

    user.refreshToken = refreshToken;
    await user.save({ validateBeforeSave: false });

    return { accessToken, refreshToken };
  } catch (error) {
    throw new ApiError(
      500,
      "Something went wrong while generating Access and Refresh Tokens",
    );
  }
};

const userRegister = asyncHandler(async (req, res) => {
  // console.log(req.body);
  const { username, password, fullName, email, phone, role } = req.body ?? {};
  if (
    ![username, password, fullName, email].every(isFilled)
  ) {
    throw new ApiError(400, "Full name, username, email and password are required");
  }
  if (password.length < 8) {
    throw new ApiError(400, "Password must be at least 8 characters");
  }
  if (role && !SIGNUP_ROLES.includes(role)) {
    throw new ApiError(
      400,
      `Invalid Role Type. Allowed Role Types are: ${SIGNUP_ROLES.join(", ")}`,
    );
  }

  // Cheking if user already exists or not
  const existedUser = await User.findOne({
    $or: [{ username: username.trim() }, { email: email.trim() }],
  });
  if (existedUser) {
    throw new ApiError(409, "User already registered");
  }

  // Profile Pic
  // console.log(req.files);
  let avatarLocalPath;
  if (
    req.files &&
    Array.isArray(req.files.avatar) &&
    req.files.avatar.length > 0
  ) {
    avatarLocalPath = req.files.avatar[0].path;
  }

  let avatar;
  if (avatarLocalPath) {
    avatar = await uploadOnCloudinary(avatarLocalPath);
    if (!avatar) {
      throw new ApiError(502, "Avatar upload failed, please try again");
    }
  }

  const user = await User.create({
    username: username.toLowerCase(),
    fullName,
    password,
    email,
    phone,
    role,
    avatar: avatar?.secure_url || null,
  });

  const createdUser = await User.findById(user._id).select(
    "-password -refreshToken",
  );

  if (!createdUser) {
    throw new ApiError(500, "Something went wrong while registering");
  }

  res
    .status(201)
    .json(new ApiResponse(200, createdUser, "User registered Sucessfully"));
});

const loginUser = asyncHandler(async (req, res) => {
  const { username, email, password } = req.body ?? {};
  if (!isFilled(username) && !isFilled(email)) {
    throw new ApiError(400, "Username or Email is required");
  }
  if (!isFilled(password)) {
    throw new ApiError(400, "Password is required");
  }

  const user = await User.findOne({
    $or: [
      ...(isFilled(username) ? [{ username }] : []),
      ...(isFilled(email) ? [{ email }] : []),
    ],
  });
  if (!user) {
    throw new ApiError(401, "Invalid user credentials");
  }

  const isPasswordValid = await user.isPasswordCorrect(password);
  if (!isPasswordValid) {
    throw new ApiError(401, "Invalid user credentials");
  }

  const { accessToken, refreshToken } = await generateAcessAndRefreshTokens(
    user._id,
  );

  // Send to cookies
  const loggedInUser = await User.findById(user._id).select(
    "-password -refreshToken",
  );

  const options = {
    httpOnly: true,
    secure: true,
  };

  return res
    .status(200)
    .cookie("accessToken", accessToken, options)
    .cookie("refreshToken", refreshToken, options)
    .json(
      new ApiResponse(
        200,
        {
          user: loggedInUser,
          accessToken,
          refreshToken,
        },
        "User logged In Successfully",
      ),
    );
});

const logoutUser = asyncHandler(async (req, res) => {
  await User.findByIdAndUpdate(
    req.user._id,
    {
      $unset: { refreshToken: 1 },
    },
  );

  const options = {
    httpOnly: true,
    secure: true,
  };

  return res
    .status(200)
    .clearCookie("accessToken", options)
    .clearCookie("refreshToken", options)
    .json(new ApiResponse(200, {}, "User logged Out"));
});

const getCurrentUser = asyncHandler(async (req, res) => {
  return res
    .status(200)
    .json(new ApiResponse(200, req.user, "User fetched successfully"));
});

const dashboardInfo = asyncHandler(async (req, res) => {
  const allReq = await Booking.find({ owner: req.user._id })
    .populate("owner", CONTACT_USER_FIELDS)
    .populate("property")
    .populate("tenant", CONTACT_USER_FIELDS)
    .sort({ createdAt: -1 });

  const allBookings = await Booking.find({ tenant: req.user._id })
    .populate("owner", CONTACT_USER_FIELDS)
    .populate("property")
    .populate("tenant", CONTACT_USER_FIELDS)
    .sort({ createdAt: -1 });

  const allListings = await Property.find({ owner: req.user._id, status: { $ne: "deleted" } }).sort({
    createdAt: -1,
  });

  const { wishlist } = await User.findById(req.user._id)
    .select("wishlist")
    .populate("wishlist");

  const data = {
    wishlist,
    allReq,
    allListings,
    allBookings,
  };
  return res.status(200).json(new ApiResponse(200, data, "Done"));
});

const refreshAccessToken = asyncHandler(async (req, res) => {
  const incomingRefreshToken =
    req.cookies?.refreshToken || req.body?.refreshToken;

  if (!incomingRefreshToken) {
    throw new ApiError(401, "unauthorized request");
  }

  try {
    const decodedToken = jwt.verify(
      incomingRefreshToken,
      process.env.REFRESH_TOKEN_SECRET,
    );

    const user = await User.findById(decodedToken?._id);

    if (!user) {
      throw new ApiError(401, "Invalid refresh token");
    }

    if (incomingRefreshToken !== user?.refreshToken) {
      throw new ApiError(401, "Refresh token is expired or used");
    }

    const options = {
      httpOnly: true,
      secure: true,
    };

    const { accessToken, refreshToken: newRefreshToken } =
      await generateAcessAndRefreshTokens(user._id);

    return res
      .status(200)
      .cookie("accessToken", accessToken, options)
      .cookie("refreshToken", newRefreshToken, options)
      .json(
        new ApiResponse(
          200,
          { accessToken, refreshToken: newRefreshToken },
          "Access token refreshed",
        ),
      );
  } catch (error) {
    throw new ApiError(401, error?.message || "Invalid refresh token");
  }
});

const updateProfile = asyncHandler(async (req, res) => {
  const required = ["fullName", "username", "email"];
  const optional = ["phone", "city", "state", "about"];
  const user = await User.findById(req.user._id);

  for (const field of [...required, ...optional]) {
    const value = req.body?.[field];
    if (value === undefined) continue;
    if (typeof value !== "string" || (required.includes(field) && !value.trim())) {
      throw new ApiError(400, `Invalid ${field}`);
    }
    user[field] = value;
  }

  const taken = await User.exists({
    _id: { $ne: user._id },
    $or: [{ username: user.username }, { email: user.email }],
  });
  if (taken) {
    throw new ApiError(409, "Email or username already in use");
  }

  await user.save();
  return res
    .status(200)
    .json(new ApiResponse(200, user, "Profile updated successfully"));
});

const updateAvatar = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, "Please choose a photo");
  }
  const avatar = await uploadOnCloudinary(req.file.path);
  if (!avatar) {
    throw new ApiError(502, "Photo upload failed, please try again");
  }

  const user = await User.findByIdAndUpdate(
    req.user._id,
    { avatar: avatar.secure_url },
    { returnDocument: "after" },
  );
  return res.status(200).json(new ApiResponse(200, user, "Photo updated"));
});

const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body ?? {};
  if (!isFilled(currentPassword) || !isFilled(newPassword)) {
    throw new ApiError(400, "Current and new password are required");
  }
  if (newPassword.length < 8) {
    throw new ApiError(400, "Password must be at least 8 characters");
  }

  const user = await User.findById(req.user._id);
  if (!(await user.isPasswordCorrect(currentPassword))) {
    throw new ApiError(400, "Current password is incorrect");
  }

  user.password = newPassword;
  user.refreshToken = null; // existing sessions can no longer be renewed
  await user.save();
  return res.status(200).json(new ApiResponse(200, {}, "Password updated"));
});

const toggleWishlist = asyncHandler(async (req, res) => {
  const { propertyId } = req.params;
  const saved = req.user.wishlist.some((id) => id.equals(propertyId));

  if (!saved && !(await Property.exists({ _id: propertyId, status: { $ne: "deleted" } }))) {
    throw new ApiError(404, "Property not found");
  }

  const user = await User.findByIdAndUpdate(
    req.user._id,
    { [saved ? "$pull" : "$addToSet"]: { wishlist: propertyId } },
    { returnDocument: "after" },
  );
  return res
    .status(200)
    .json(new ApiResponse(200, user.wishlist, saved ? "Removed from wishlist" : "Saved to wishlist"));
});

export {
  userRegister,
  loginUser,
  logoutUser,
  getCurrentUser,
  dashboardInfo,
  refreshAccessToken,
  updateProfile,
  updateAvatar,
  changePassword,
  toggleWishlist,
};
