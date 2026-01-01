const Article = require('../models/Article');

// 获取所有文章
exports.getArticles = async (req, res) => {
  try {
    const { page = 1, limit = 10, category, tag, search } = req.query;
    
    // 构建查询条件
    let query = { isPublished: true };
    
    if (category) {
      query.category = category;
    }
    
    if (tag) {
      query.tags = tag;
    }
    
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { content: { $regex: search, $options: 'i' } }
      ];
    }
    
    // 分页
    const skip = (page - 1) * limit;
    
    // 执行查询
    const articles = await Article.find(query)
      .populate('author', 'username avatar')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));
    
    // 获取总数
    const total = await Article.countDocuments(query);
    
    res.json({
      success: true,
      count: articles.length,
      total,
      totalPages: Math.ceil(total / limit),
      currentPage: parseInt(page),
      data: articles
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// 获取单篇文章
exports.getArticle = async (req, res) => {
  try {
    const article = await Article.findById(req.params.id)
      .populate('author', 'username avatar bio')
      .populate('comments.user', 'username avatar');
    
    if (!article) {
      return res.status(404).json({
        success: false,
        error: '文章不存在'
      });
    }
    
    // 增加阅读量
    article.views += 1;
    await article.save();
    
    res.json({
      success: true,
      data: article
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// 创建文章
exports.createArticle = async (req, res) => {
  try {
    const { title, content, tags, category, excerpt } = req.body;
    
    // 创建文章
    const article = await Article.create({
      title,
      content,
      excerpt,
      tags: tags ? tags.split(',').map(tag => tag.trim()) : [],
      category: category || '文章',
      author: req.user.id
    });
    
    res.status(201).json({
      success: true,
      data: article
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// 更新文章
exports.updateArticle = async (req, res) => {
  try {
    let article = await Article.findById(req.params.id);
    
    if (!article) {
      return res.status(404).json({
        success: false,
        error: '文章不存在'
      });
    }
    
    // 检查权限
    if (article.author.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: '无权修改此文章'
      });
    }
    
    // 更新文章
    article = await Article.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    
    res.json({
      success: true,
      data: article
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// 删除文章
exports.deleteArticle = async (req, res) => {
  try {
    const article = await Article.findById(req.params.id);
    
    if (!article) {
      return res.status(404).json({
        success: false,
        error: '文章不存在'
      });
    }
    
    // 检查权限
    if (article.author.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: '无权删除此文章'
      });
    }
    
    await article.remove();
    
    res.json({
      success: true,
      message: '文章已删除'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};

// 添加评论
exports.addComment = async (req, res) => {
  try {
    const { content } = req.body;
    
    const article = await Article.findById(req.params.id);
    
    if (!article) {
      return res.status(404).json({
        success: false,
        error: '文章不存在'
      });
    }
    
    // 添加评论
    article.comments.push({
      user: req.user.id,
      content
    });
    
    await article.save();
    
    res.status(201).json({
      success: true,
      data: article.comments
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
};