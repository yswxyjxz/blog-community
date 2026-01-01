const express = require('express');
const router = express.Router();
const {
  getArticles,
  getArticle,
  createArticle,
  updateArticle,
  deleteArticle,
  addComment
} = require('../controllers/articleController');
const { protect } = require('../middleware/auth');

// 公开路由
router.get('/', getArticles);
router.get('/:id', getArticle);

// 需要认证的路由
router.post('/', protect, createArticle);
router.put('/:id', protect, updateArticle);
router.delete('/:id', protect, deleteArticle);
router.post('/:id/comments', protect, addComment);

module.exports = router;