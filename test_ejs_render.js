const ejs = require('ejs');
const fs = require('fs');

const template = fs.readFileSync('C:\\Users\\kalas\\LegalCaseManagementJava\\views\\dashboard.ejs', 'utf8');

try {
  const result = ejs.render(template, {
    title: 'Dashboard',
    user: { role: 'ADMIN', fullName: 'Admin User' },
    myCases: 5
  });
  console.log('SUCCESS: Rendered without SyntaxError');
  console.log('Output length:', result.length);
  // Check for partials references
  const hasSidebar = result.includes('sidebar');
  const hasTopbar = result.includes('topbar');
  console.log('Has sidebar reference:', hasSidebar);
  console.log('Has topbar reference:', hasTopbar);
} catch(e) {
  console.log('ERROR during EJS render:', e.message);
  process.exit(1);
}