/**
 * 复制静态文件（HTML、CSS）到构建目录
 */
const fs = require('fs');
const path = require('path');

const srcDir = path.join(__dirname, '../src/renderer');
const distDir = path.join(__dirname, '../dist/renderer');

// 确保目标目录存在
if (!fs.existsSync(distDir)) {
  fs.mkdirSync(distDir, { recursive: true });
}

// 需要复制的文件
const filesToCopy = ['index.html', 'styles.css'];

filesToCopy.forEach(file => {
  const srcPath = path.join(srcDir, file);
  const distPath = path.join(distDir, file);
  
  if (fs.existsSync(srcPath)) {
    fs.copyFileSync(srcPath, distPath);
    console.log(`✓ 已复制: ${file}`);
  } else {
    console.warn(`⚠ 文件不存在: ${file}`);
  }
});

console.log('静态文件复制完成！');

