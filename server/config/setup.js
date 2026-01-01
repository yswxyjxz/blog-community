const mongoose = require('mongoose');
const User = require('../models/User');
const Article = require('../models/Article');
require('dotenv').config();

const setupDatabase = async () => {
  try {
    // 连接数据库
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/blog-community');
    console.log('数据库连接成功');
    
    // 清空现有数据（可选）
    // await User.deleteMany({});
    // await Article.deleteMany({});
    
    // 创建示例用户
    const users = [
      {
        username: '文学爱好者',
        email: 'reader@example.com',
        password: 'password123',
        bio: '热爱文学，喜欢阅读和写作'
      },
      {
        username: '诗词达人',
        email: 'poetry@example.com',
        password: 'password123',
        bio: '专注于古典诗词创作'
      }
    ];
    
    const createdUsers = [];
    for (const userData of users) {
      const user = new User(userData);
      await user.save();
      createdUsers.push(user);
      console.log(`用户创建成功: ${user.username}`);
    }
    
    // 创建示例文章
    const articles = [
      {
        title: '深夜读书有感',
        content: '<p>在这个寂静的夜晚，翻开一本旧书，仿佛穿越时光...</p>',
        excerpt: '关于读书的感悟与思考',
        author: createdUsers[0]._id,
        tags: ['读书', '感悟', '文学'],
        category: '随笔'
      },
      {
        title: '春江花月夜',
        content: '<p>春江潮水连海平，海上明月共潮生...</p>',
        excerpt: '仿写张若虚的春江花月夜',
        author: createdUsers[1]._id,
        tags: ['诗词', '春天', '夜晚'],
        category: '诗词'
      }
    ];
    
    for (const articleData of articles) {
      const article = new Article(articleData);
      await article.save();
      console.log(`文章创建成功: ${article.title}`);
    }
    
    console.log('数据库设置完成！');
    process.exit(0);
  } catch (error) {
    console.error('数据库设置失败:', error);
    process.exit(1);
  }
};

setupDatabase();