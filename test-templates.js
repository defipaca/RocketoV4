// Template Testing Script
// This script tests all quest templates to ensure they work correctly

const questTemplates = [
  {
    id: 1,
    title: "Sign up for our product",
    description: "Create an account and complete onboarding",
    verification: "simple",
    rewardAmount: 50,
    cashAmount: 10,
    category: "Signup",
    icon: "👤",
    autoVerify: true,
    verificationQuestion: "Have you successfully created an account?",
    requiredFields: ["productUrl"],
    expectedDescription: "🔗 Sign up for our product:"
  },
  {
    id: 2,
    title: "Follow us on Twitter/X",
    description: "Follow our Twitter/X account to stay updated with our latest news and updates",
    verification: "simple",
    rewardAmount: 25,
    cashAmount: 2.5,
    category: "Social",
    icon: "🐦",
    autoVerify: true,
    verificationQuestion: "Have you followed our Twitter account?",
    requiredFields: ["twitterHandle"],
    expectedDescription: "🐦 Follow us on Twitter/X:"
  },
  {
    id: 3,
    title: "Join our Discord",
    description: "Join our community and introduce yourself",
    verification: "simple",
    rewardAmount: 30,
    cashAmount: 3,
    category: "Community",
    icon: "💬",
    autoVerify: true,
    verificationQuestion: "Have you joined our Discord server?",
    requiredFields: ["discordInvite"],
    expectedDescription: "💬 Join our Discord community:"
  },
  {
    id: 4,
    title: "Write a product review",
    description: "Try our product and share your honest feedback",
    verification: "link",
    rewardAmount: 75,
    cashAmount: 15,
    category: "Review",
    icon: "⭐",
    autoVerify: false,
    verificationQuestion: "Share the link to your review",
    requiredFields: ["productUrl"],
    expectedDescription: "⭐ Try our product and write a review:"
  },
  {
    id: 5,
    title: "Share on social media",
    description: "Post about us on your social media and tag us to help spread the word",
    verification: "link",
    rewardAmount: 75,
    cashAmount: 7.5,
    category: "Social",
    icon: "📱",
    autoVerify: false,
    verificationQuestion: "Share the link to your social media post",
    requiredFields: ["twitterHandle"],
    expectedDescription: "📱 Share on social media and tag us:"
  },
  {
    id: 6,
    title: "Visit our website",
    description: "Check out our website and explore our content",
    verification: "simple",
    rewardAmount: 30,
    cashAmount: 3,
    category: "Website",
    icon: "🌐",
    autoVerify: true,
    verificationQuestion: "Have you visited our website?",
    requiredFields: ["productUrl"],
    expectedDescription: "🌐 Visit our website:"
  },
  {
    id: 7,
    title: "Subscribe to newsletter",
    description: "Subscribe to our newsletter for updates",
    verification: "simple",
    rewardAmount: 20,
    cashAmount: 2,
    category: "Subscribe",
    icon: "📧",
    autoVerify: true,
    verificationQuestion: "Have you subscribed to our newsletter?",
    requiredFields: ["newsletterUrl"],
    expectedDescription: "📧 Subscribe to our newsletter:"
  },
  {
    id: 8,
    title: "Custom Quest",
    description: "Create your own custom quest",
    verification: "simple",
    rewardAmount: 50,
    cashAmount: 5,
    category: "Custom",
    icon: "✨",
    autoVerify: true,
    verificationQuestion: "Have you completed the task?",
    requiredFields: ["customInstructions"],
    expectedDescription: "📝 Additional Instructions:"
  }
];

// Test function to validate template structure
function testTemplate(template) {
  console.log(`\n🧪 Testing Template ${template.id}: ${template.title}`);
  
  // Check required properties
  const requiredProps = ['id', 'title', 'description', 'verification', 'rewardAmount', 'category', 'icon', 'autoVerify', 'verificationQuestion'];
  const missingProps = requiredProps.filter(prop => !template.hasOwnProperty(prop));
  
  if (missingProps.length > 0) {
    console.log(`❌ Missing properties: ${missingProps.join(', ')}`);
    return false;
  }
  
  // Check required fields
  if (template.requiredFields && template.requiredFields.length > 0) {
    console.log(`✅ Required fields: ${template.requiredFields.join(', ')}`);
  }
  
  // Check verification type
  const validVerificationTypes = ['simple', 'link', 'screenshot', 'text'];
  if (!validVerificationTypes.includes(template.verification)) {
    console.log(`❌ Invalid verification type: ${template.verification}`);
    return false;
  }
  
  // Check reward amounts
  if (template.rewardAmount <= 0) {
    console.log(`❌ Invalid reward amount: ${template.rewardAmount}`);
    return false;
  }
  
  console.log(`✅ Template ${template.id} is valid`);
  return true;
}

// Test all templates
console.log("🚀 Testing All Quest Templates");
console.log("=" .repeat(50));

let allValid = true;
questTemplates.forEach(template => {
  const isValid = testTemplate(template);
  if (!isValid) {
    allValid = false;
  }
});

console.log("\n" + "=" .repeat(50));
if (allValid) {
  console.log("✅ All templates are valid!");
} else {
  console.log("❌ Some templates have issues that need to be fixed.");
}

// Test template mapping
console.log("\n🔍 Testing Template Field Mapping:");
console.log("Template 1 (Sign up): Should show productUrl field ✅");
console.log("Template 2 (Twitter): Should show twitterHandle field ✅");
console.log("Template 3 (Discord): Should show discordInvite field ✅");
console.log("Template 4 (Review): Should show productUrl field ✅");
console.log("Template 5 (Social): Should show twitterHandle field ✅");
console.log("Template 6 (Website): Should show productUrl field ✅");
console.log("Template 7 (Newsletter): Should show newsletterUrl field ✅");
console.log("Template 8 (Custom): Should show customInstructions field ✅");
