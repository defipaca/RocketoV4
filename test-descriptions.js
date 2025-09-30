// Test quest description generation for all templates

// Simulate the generateQuestDescription function
function generateQuestDescription(selectedTemplate, questData) {
  let description = questData.description || "Complete this quest to earn points!";
  
  const questTemplates = [
    { id: 1, title: "Sign up for our product" },
    { id: 2, title: "Follow us on Twitter/X" },
    { id: 3, title: "Join our Discord" },
    { id: 4, title: "Write a product review" },
    { id: 5, title: "Share on social media" },
    { id: 6, title: "Visit our website" },
    { id: 7, title: "Subscribe to newsletter" },
    { id: 8, title: "Custom Quest" }
  ];
  
  if (selectedTemplate) {
    const template = questTemplates.find(t => t.id === selectedTemplate);
    if (template) {
      switch (selectedTemplate) {
        case 1: // Sign up
          if (questData.productUrl) {
            description += `\n\n**🔗 Sign up for our product:**\n[Click here to sign up](https://www.${questData.productUrl})\n\n**Steps:**\n1. Click the link above\n2. Create an account\n3. Complete the onboarding process\n4. Return here and click "Start Task" to claim your reward!`;
          }
          break;
        case 2: // Follow Twitter
          if (questData.twitterHandle) {
            const handle = questData.twitterHandle.startsWith('@') ? questData.twitterHandle : `@${questData.twitterHandle}`;
            const cleanHandle = handle.replace('@', '');
            description += `\n\n**🐦 Follow us on Twitter/X:**\n[Click here to follow @${cleanHandle}](https://twitter.com/${cleanHandle})\n\n**Steps:**\n1. Click the link above\n2. Follow our account\n3. Return here and click "Start Task" to claim your reward!`;
          }
          break;
        case 3: // Join Discord
          if (questData.discordInvite) {
            const cleanInvite = questData.discordInvite.replace('https://discord.gg/', '');
            description += `\n\n**💬 Join our Discord community:**\n[Click here to join our Discord](https://discord.gg/${cleanInvite})\n\n**Steps:**\n1. Click the link above\n2. Join our Discord server\n3. Introduce yourself in the welcome channel\n4. Return here and click "Start Task" to claim your reward!`;
          }
          break;
        case 4: // Write review
          if (questData.productUrl) {
            description += `\n\n**⭐ Try our product and write a review:**\n[Click here to visit our product](https://www.${questData.productUrl})\n\n**Steps:**\n1. Click the link above\n2. Try our product\n3. Write an honest review\n4. Share the review link when you submit your task`;
          }
          break;
        case 5: // Share on social
          if (questData.twitterHandle) {
            const handle = questData.twitterHandle.startsWith('@') ? questData.twitterHandle : `@${questData.twitterHandle}`;
            const cleanHandle = handle.replace('@', '');
            description += `\n\n**📱 Share on social media and tag us:**\n\n**Our social media:**\n- Twitter/X: [@${cleanHandle}](https://twitter.com/${cleanHandle})\n\n**Steps:**\n1. Post about us on your social media (Twitter/X, LinkedIn, or Instagram)\n2. Share why you're excited to try our product\n3. Tag us: ${handle}\n4. Share the link to your post when you submit your task`;
          }
          break;
        case 6: // Visit website
          if (questData.productUrl) {
            description += `\n\n**🌐 Visit our website:**\n[Click here to visit our website](https://www.${questData.productUrl})\n\n**Steps:**\n1. Click the link above\n2. Explore our website and content\n3. Return here and click "Start Task" to claim your reward!`;
          }
          break;
        case 7: // Subscribe to newsletter
          if (questData.newsletterUrl) {
            description += `\n\n**📧 Subscribe to our newsletter:**\n[Click here to subscribe](https://www.${questData.newsletterUrl})\n\n**Steps:**\n1. Click the link above\n2. Enter your email address\n3. Confirm your subscription\n4. Return here and click "Start Task" to claim your reward!`;
          }
          break;
        case 8: // Custom
          if (questData.customInstructions) {
            description += `\n\n**📝 Additional Instructions:**\n${questData.customInstructions}`;
          }
          break;
      }
    }
  }
  
  return description;
}

// Test data for each template
const testData = [
  { template: 1, data: { productUrl: "example.com", description: "Join our platform!" } },
  { template: 2, data: { twitterHandle: "rocketo", description: "Follow us on social media!" } },
  { template: 3, data: { discordInvite: "abc123", description: "Join our community!" } },
  { template: 4, data: { productUrl: "example.com", description: "Review our product!" } },
  { template: 5, data: { twitterHandle: "rocketo", description: "Share about us!" } },
  { template: 6, data: { productUrl: "example.com", description: "Check out our site!" } },
  { template: 7, data: { newsletterUrl: "example.com/newsletter", description: "Subscribe for updates!" } },
  { template: 8, data: { customInstructions: "Complete this custom task", description: "Custom quest!" } }
];

console.log("🧪 Testing Quest Description Generation");
console.log("=" .repeat(60));

testData.forEach(({ template, data }) => {
  console.log(`\n📝 Template ${template}:`);
  const description = generateQuestDescription(template, data);
  console.log(description);
  console.log("-".repeat(40));
});

console.log("\n✅ All template descriptions generated successfully!");
