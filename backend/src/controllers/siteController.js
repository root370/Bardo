import SacredSite from '../models/SacredSite.js';

// @desc    获取所有圣地
// @route   GET /api/sites
// @access  Public
export const getAllSites = async (req, res) => {
  try {
    const sites = await SacredSite.find({}).select('-__v -createdAt -updatedAt');
    res.json({
      success: true,
      count: sites.length,
      data: sites
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '获取圣地数据失败',
      error: error.message
    });
  }
};

// @desc    根据ID获取单个圣地
// @route   GET /api/sites/:id
// @access  Public
export const getSiteById = async (req, res) => {
  try {
    const site = await SacredSite.findOne({ id: req.params.id }).select('-__v -createdAt -updatedAt');

    if (!site) {
      return res.status(404).json({
        success: false,
        message: '未找到该圣地'
      });
    }

    res.json({
      success: true,
      data: site
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '获取圣地数据失败',
      error: error.message
    });
  }
};

// @desc    创建新圣地
// @route   POST /api/sites
// @access  Private (后续可添加认证)
export const createSite = async (req, res) => {
  try {
    const site = await SacredSite.create(req.body);
    res.status(201).json({
      success: true,
      data: site
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: '创建圣地失败',
      error: error.message
    });
  }
};

// @desc    更新圣地信息
// @route   PUT /api/sites/:id
// @access  Private (后续可添加认证)
export const updateSite = async (req, res) => {
  try {
    const site = await SacredSite.findOneAndUpdate(
      { id: req.params.id },
      req.body,
      { new: true, runValidators: true }
    );

    if (!site) {
      return res.status(404).json({
        success: false,
        message: '未找到该圣地'
      });
    }

    res.json({
      success: true,
      data: site
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: '更新圣地失败',
      error: error.message
    });
  }
};

// @desc    删除圣地
// @route   DELETE /api/sites/:id
// @access  Private (后续可添加认证)
export const deleteSite = async (req, res) => {
  try {
    const site = await SacredSite.findOneAndDelete({ id: req.params.id });

    if (!site) {
      return res.status(404).json({
        success: false,
        message: '未找到该圣地'
      });
    }

    res.json({
      success: true,
      message: '圣地已删除'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '删除圣地失败',
      error: error.message
    });
  }
};
