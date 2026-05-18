const Setting = require("../models/Setting");

// @desc    Get store settings
// @route   GET /api/settings
// @access  Public
const getSettings = async (req, res) => {
  try {
    let settings = await Setting.findOne();
    if (!settings) {
      settings = await Setting.create({});
    }
    res.json(settings);
  } catch (error) {
    res.status(500).json({ error: "Server Error" });
  }
};

// @desc    Update store settings
// @route   PUT /api/settings
// @access  Private/Admin
const updateSettings = async (req, res) => {
  try {
    let settings = await Setting.findOne();
    if (!settings) {
      settings = await Setting.create({});
    }

    const { storeName, contactEmail, maintenanceMode } = req.body;

    settings.storeName = storeName !== undefined ? storeName : settings.storeName;
    settings.contactEmail = contactEmail !== undefined ? contactEmail : settings.contactEmail;
    settings.maintenanceMode = maintenanceMode !== undefined ? maintenanceMode : settings.maintenanceMode;

    const updatedSettings = await settings.save();
    res.json(updatedSettings);
  } catch (error) {
    res.status(500).json({ error: "Server Error" });
  }
};

module.exports = {
  getSettings,
  updateSettings,
};
