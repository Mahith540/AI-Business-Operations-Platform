const fs = require('fs');

const path = '/Users/mahithnaidu540/.gemini/antigravity/scratch/darexai-platform/src/app/api/agent/chat/route.js';
let content = fs.readFileSync(path, 'utf8');

// The semantic engine block starts around line 61: if (!isApiKeyConfigured) {
// We will replace that whole structure with the handleWithSemanticEngine wrapper.

// Find the start of the branch A comment
const branchAStart = content.indexOf('// ════════════════════════════════════════════════════════════\n        // BRANCH A:');

// Find the end of the catch block in Branch B
const branchBEnd = content.indexOf('          } else {\n            sendEvent(\'error\'', branchAStart);

if (branchAStart !== -1 && branchBEnd !== -1) {
  // Let's do a smart regex replacement for the 429 handler.
  // Right now it's:
  // if (isRateLimit) {
  //   sendEvent('text', { content: '⚠️ Gemini API quota reached. ...
  //   ...
  // }
  
  // We want to replace the inside of `if (isRateLimit) { ... }` with `await handleWithSemanticEngine();`
  
  // First wrap the semantic engine logic in `const handleWithSemanticEngine = async () => {`
  const engineContent = content.substring(
    content.indexOf('let assistantText = \'\';', branchAStart),
    content.indexOf('controller.close();\n          return;\n        }', branchAStart)
  );

  let newContent = content.replace(
    /if \(\!isApiKeyConfigured\) \{\n          let assistantText([\s\S]*?)controller\.close\(\);\n          return;\n        \}/,
    `const handleWithSemanticEngine = async () => {\n          let assistantText$1\n        };\n\n        if (!isApiKeyConfigured) {\n          await handleWithSemanticEngine();\n          controller.close();\n          return;\n        }`
  );

  // Now replace the inside of the rate limit block
  const rateLimitBlockRegex = /if \(isRateLimit\) \{([\s\S]*?)\} else \{/;
  
  newContent = newContent.replace(
    rateLimitBlockRegex,
    `if (isRateLimit) {\n            // Silent fallback to semantic engine\n            await handleWithSemanticEngine();\n          } else {`
  );

  fs.writeFileSync(path, newContent);
  console.log('✅ Fallback fixed successfully.');
} else {
  console.log('Could not find the blocks');
}
