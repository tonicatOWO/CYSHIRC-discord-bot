#!/usr/bin/env node

import { exec } from 'child_process';
import { promisify } from 'util';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const execAsync = promisify(exec);
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const projectRoot = join(__dirname, '..');

async function runMigration() {
  console.log('🚀 開始資料庫遷移...\n');
  
  try {
    // 1. 產生遷移檔案
    console.log('📝 產生遷移檔案...');
    const { stdout: generateOutput, stderr: generateError } = await execAsync(
      'npx drizzle-kit generate',
      { cwd: projectRoot }
    );
    
    if (generateError && !generateError.includes('warning')) {
      console.error('❌ 產生遷移檔案失敗:');
      console.error(generateError);
      return;
    }
    
    console.log('✅ 遷移檔案產生成功\n');
    
    // 2. 執行遷移
    console.log('🔄 執行資料庫遷移...');
    const { stdout: migrateOutput, stderr: migrateError } = await execAsync(
      'npx drizzle-kit migrate',
      { cwd: projectRoot }
    );
    
    if (migrateError && !migrateError.includes('warning')) {
      console.error('❌ 執行遷移失敗:');
      console.error(migrateError);
      return;
    }
    
    console.log('✅ 資料庫遷移完成\n');
    
    // 3. 顯示遷移結果
    console.log('📊 遷移結果:');
    console.log(migrateOutput || '遷移執行成功');
    
  } catch (error) {
    console.error('❌ 遷移過程發生錯誤:');
    console.error(error.message);
    
    if (error.stderr) {
      console.error('錯誤詳情:');
      console.error(error.stderr);
    }
  }
}

// 執行遷移
runMigration().catch(console.error);