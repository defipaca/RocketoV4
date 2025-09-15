// Server-side email API endpoint for Vercel
export default async function handler(req, res) {
  // Set CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  // Handle preflight requests
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  // Only allow POST requests
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { recipient, userRole, firstName, subject, message, type } = req.body;

    // Validate required fields
    if (!recipient || !recipient.email) {
      return res.status(400).json({ error: 'Recipient email is required' });
    }

    // Get SendGrid API key from environment
    const apiKey = process.env.SENDGRID_API_KEY;
    if (!apiKey) {
      console.error('SendGrid API key not configured');
      return res.status(500).json({ error: 'Email service not configured' });
    }

    let emailData;
    
    if (type === 'welcome') {
      // Generate welcome email template
      emailData = generateWelcomeEmail({ recipient, userRole, firstName });
    } else if (type === 'notification') {
      // Generate notification email template
      emailData = {
        subject: subject || 'Notification from Rocketo',
        html: `<p>${message || 'You have a new notification from Rocketo.'}</p>`,
        text: message || 'You have a new notification from Rocketo.'
      };
    } else {
      return res.status(400).json({ error: 'Invalid email type' });
    }

    // Send email via SendGrid
    const response = await fetch('https://api.sendgrid.com/v3/mail/send', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        personalizations: [{
          to: [{ 
            email: recipient.email, 
            name: recipient.name || recipient.email.split('@')[0] 
          }],
          subject: emailData.subject,
        }],
        from: { 
          email: process.env.FROM_EMAIL || 'noreply@rocketo.com', 
          name: 'Rocketo Team' 
        },
        content: [
          { type: 'text/plain', value: emailData.text },
          { type: 'text/html', value: emailData.html },
        ],
      }),
    });

    if (response.ok) {
      console.log('✅ Email sent successfully to:', recipient.email);
      return res.status(200).json({ 
        success: true, 
        message: 'Email sent successfully' 
      });
    } else {
      const errorText = await response.text();
      console.error('❌ SendGrid API error:', response.status, errorText);
      return res.status(500).json({ 
        error: 'Failed to send email',
        details: errorText
      });
    }

  } catch (error) {
    console.error('❌ Email API error:', error);
    return res.status(500).json({ 
      error: 'Internal server error',
      details: error.message
    });
  }
}

// Generate welcome email template (moved from client-side)
function generateWelcomeEmail(data) {
  const { recipient, userRole, firstName } = data;
  const name = firstName || recipient.name || 'there';

  if (userRole === 'community') {
    return {
      subject: '🚀 Welcome to Rocketo - Start Earning Points!',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Welcome to Rocketo</title>
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #f8f9fa; padding: 30px; border-radius: 0 0 10px 10px; }
            .button { display: inline-block; background: #10b981; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: 600; margin: 20px 0; }
            .feature { margin: 20px 0; padding: 15px; background: white; border-radius: 8px; border-left: 4px solid #10b981; }
            .footer { text-align: center; margin-top: 30px; color: #666; font-size: 14px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🚀 Welcome to Rocketo!</h1>
              <p>Hi ${name}, you're now part of the community!</p>
            </div>
            <div class="content">
              <h2>Ready to start earning points?</h2>
              <p>You've joined as a <strong>Community Member</strong> - here's what you can do:</p>
              
              <div class="feature">
                <h3>🎯 Complete Quests</h3>
                <p>Browse and complete quests from amazing startups. Each quest earns you points!</p>
              </div>
              
              <div class="feature">
                <h3>💰 Earn Rewards</h3>
                <p>Convert your points to cash or redeem amazing rewards from our store.</p>
              </div>
              
              <div class="feature">
                <h3>🏆 Unlock Badges</h3>
                <p>Complete quests to unlock exclusive OG badges and achievements.</p>
              </div>
              
              <div style="text-align: center;">
                <a href="https://rocketo.co/community" class="button">Start Your First Quest</a>
              </div>
              
              <div style="background: #fef3c7; border: 1px solid #f59e0b; border-radius: 8px; padding: 20px; margin: 20px 0; text-align: center;">
                <h3 style="color: #92400e; margin: 0 0 10px 0;">🎉 You're a Beta Pioneer!</h3>
                <p style="color: #92400e; margin: 0;"><strong>Thank you for your early support!</strong> You're among the first to experience Rocketo. Stay tuned for our full launch with even more exciting features!</p>
              </div>
              
              <p><strong>Beta Launch Special:</strong> All features are currently free during our beta testing phase!</p>
            </div>
            <div class="footer">
              <p><strong>We'd love your feedback!</strong> Reply to this email with any thoughts, suggestions, or issues you encounter.</p>
              <p>Questions? Reply to this email or visit our help center.</p>
              <p>© 2024 Rocketo. All rights reserved.</p>
            </div>
          </div>
        </body>
        </html>
      `,
      text: `
        Welcome to Rocketo!
        
        Hi ${name},
        
        You've joined as a Community Member! Here's what you can do:
        
        🎯 Complete Quests - Browse and complete quests from amazing startups
        💰 Earn Rewards - Convert points to cash or redeem rewards
        🏆 Unlock Badges - Complete quests to unlock exclusive achievements
        
        Start your first quest: https://rocketo.co/community
        
        🎉 You're a Beta Pioneer!
        Thank you for your early support! You're among the first to experience Rocketo. Stay tuned for our full launch with even more exciting features!
        
        Beta Launch Special: All features are currently free during our beta testing phase!
        
        We'd love your feedback! Reply to this email with any thoughts, suggestions, or issues you encounter.
        
        Questions? Reply to this email.
        
        © 2024 Rocketo. All rights reserved.
      `
    };
  } else if (userRole === 'startup_unverified' || userRole === 'startup_verified') {
    return {
      subject: '🚀 Welcome to Rocketo - Launch Your First Campaign!',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Welcome to Rocketo</title>
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #f8f9fa; padding: 30px; border-radius: 0 0 10px 10px; }
            .button { display: inline-block; background: #3b82f6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: 600; margin: 20px 0; }
            .feature { margin: 20px 0; padding: 15px; background: white; border-radius: 8px; border-left: 4px solid #3b82f6; }
            .footer { text-align: center; margin-top: 30px; color: #666; font-size: 14px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🚀 Welcome to Rocketo!</h1>
              <p>Hi ${name}, let's grow your startup!</p>
            </div>
            <div class="content">
              <h2>Ready to launch your first campaign?</h2>
              <p>You've joined as a <strong>Startup Builder</strong> - here's what you can do:</p>
              
              <div class="feature">
                <h3>📈 Create Campaigns</h3>
                <p>Launch engaging quest campaigns to grow your community and get authentic engagement.</p>
              </div>
              
              <div class="feature">
                <h3>📊 Track Performance</h3>
                <p>Get detailed analytics on campaign performance, completion rates, and ROI.</p>
              </div>
              
              <div class="feature">
                <h3>💰 Beta Pricing</h3>
                <p>Secure your beta pricing - locked-in rates for life during our beta launch!</p>
              </div>
              
              <div style="text-align: center;">
                <a href="https://rocketo.co/startup" class="button">Create Your First Campaign</a>
              </div>
              
              <div style="background: #fef3c7; border: 1px solid #f59e0b; border-radius: 8px; padding: 20px; margin: 20px 0; text-align: center;">
                <h3 style="color: #92400e; margin: 0 0 10px 0;">🎉 You're a Beta Pioneer!</h3>
                <p style="color: #92400e; margin: 0;"><strong>Thank you for your early support!</strong> You're among the first to experience Rocketo. Stay tuned for our full launch with even more exciting features!</p>
              </div>
              
              <p><strong>Beta Launch Special:</strong> All features are currently available to everyone during our beta testing phase!</p>
            </div>
            <div class="footer">
              <p><strong>We'd love your feedback!</strong> Reply to this email with any thoughts, suggestions, or issues you encounter.</p>
              <p>Questions? Reply to this email or visit our help center.</p>
              <p>© 2024 Rocketo. All rights reserved.</p>
            </div>
          </div>
        </body>
        </html>
      `,
      text: `
        Welcome to Rocketo!
        
        Hi ${name},
        
        You've joined as a Startup Builder! Here's what you can do:
        
        📈 Create Campaigns - Launch engaging quest campaigns
        📊 Track Performance - Get detailed analytics and ROI insights
        💰 Beta Pricing - Secure locked-in rates for life
        
        Create your first campaign: https://rocketo.co/startup
        
        🎉 You're a Beta Pioneer!
        Thank you for your early support! You're among the first to experience Rocketo. Stay tuned for our full launch with even more exciting features!
        
        Beta Launch Special: All features are currently available during our beta testing phase!
        
        We'd love your feedback! Reply to this email with any thoughts, suggestions, or issues you encounter.
        
        Questions? Reply to this email.
        
        © 2024 Rocketo. All rights reserved.
      `
    };
  }

  // Default template
  return {
    subject: '🚀 Welcome to Rocketo!',
    html: `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Welcome to Rocketo</title>
      </head>
      <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
        <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
          <h1>🚀 Welcome to Rocketo!</h1>
          <p>Hi ${name},</p>
          <p>Welcome to the future of community-led growth!</p>
          <div style="background: #fef3c7; border: 1px solid #f59e0b; border-radius: 8px; padding: 20px; margin: 20px 0; text-align: center;">
            <h3 style="color: #92400e; margin: 0 0 10px 0;">🎉 You're a Beta Pioneer!</h3>
            <p style="color: #92400e; margin: 0;"><strong>Thank you for your early support!</strong> You're among the first to experience Rocketo. Stay tuned for our full launch with even more exciting features!</p>
          </div>
          <p>Get started: <a href="https://rocketo.co">https://rocketo.co</a></p>
          <p><strong>We'd love your feedback!</strong> Reply to this email with any thoughts, suggestions, or issues you encounter.</p>
          <p>© 2024 Rocketo. All rights reserved.</p>
        </div>
      </body>
      </html>
    `,
    text: `
      Welcome to Rocketo!
      
      Hi ${name},
      
      Welcome to the future of community-led growth!
      
      🎉 You're a Beta Pioneer!
      Thank you for your early support! You're among the first to experience Rocketo. Stay tuned for our full launch with even more exciting features!
      
      Get started: https://rocketo.co
      
      We'd love your feedback! Reply to this email with any thoughts, suggestions, or issues you encounter.
      
      © 2024 Rocketo. All rights reserved.
    `
  };
}
