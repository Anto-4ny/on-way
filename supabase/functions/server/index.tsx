import { Hono } from 'npm:hono';
import { cors } from 'npm:hono/cors';
import { logger } from 'npm:hono/logger';
import { createClient } from 'npm:@supabase/supabase-js@2';
import * as kv from './kv_store.tsx';

const app = new Hono();

// CORS and logging middleware
app.use('*', cors());
app.use('*', logger(console.log));

// Supabase client
const supabase = createClient(
  Deno.env.get('SUPABASE_URL') ?? '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
);

// Auth helper
async function getUserFromToken(authHeader: string | null) {
  if (!authHeader) return null;
  const token = authHeader.split(' ')[1];
  if (!token) return null;
  const { data: { user }, error } = await supabase.auth.getUser(token);
  if (error || !user) return null;
  return user;
}

// ============ AUTH ROUTES ============

// Sign up
app.post('/make-server-ec1cbc42/auth/signup', async (c) => {
  try {
    const { email, password, name, userType = 'customer' } = await c.req.json();
    
    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      user_metadata: { name, userType },
      // Automatically confirm the user's email since an email server hasn't been configured.
      email_confirm: true
    });

    if (error) {
      console.log('Signup error:', error);
      return c.json({ error: error.message }, 400);
    }

    // Create user profile in KV store
    await kv.set(`user:${data.user.id}`, {
      id: data.user.id,
      email,
      name,
      userType,
      walletBalance: 0,
      coins: 100, // Welcome coins
      isPlusUser: false,
      createdAt: new Date().toISOString()
    });

    return c.json({ user: data.user });
  } catch (error) {
    console.log('Signup error:', error);
    return c.json({ error: 'Signup failed' }, 500);
  }
});

// Get current user profile
app.get('/make-server-ec1cbc42/auth/profile', async (c) => {
  try {
    const user = await getUserFromToken(c.req.header('Authorization'));
    if (!user) return c.json({ error: 'Unauthorized' }, 401);

    const profile = await kv.get(`user:${user.id}`);
    return c.json({ profile });
  } catch (error) {
    console.log('Profile fetch error:', error);
    return c.json({ error: 'Failed to fetch profile' }, 500);
  }
});

// Update user profile
app.put('/make-server-ec1cbc42/auth/profile', async (c) => {
  try {
    const user = await getUserFromToken(c.req.header('Authorization'));
    if (!user) return c.json({ error: 'Unauthorized' }, 401);

    const updates = await c.req.json();
    const currentProfile = await kv.get(`user:${user.id}`);
    
    const updatedProfile = { ...currentProfile, ...updates, id: user.id };
    await kv.set(`user:${user.id}`, updatedProfile);

    return c.json({ profile: updatedProfile });
  } catch (error) {
    console.log('Profile update error:', error);
    return c.json({ error: 'Failed to update profile' }, 500);
  }
});

// ============ WALLET ROUTES ============

// Get wallet balance
app.get('/make-server-ec1cbc42/wallet/balance', async (c) => {
  try {
    const user = await getUserFromToken(c.req.header('Authorization'));
    if (!user) return c.json({ error: 'Unauthorized' }, 401);

    const profile = await kv.get(`user:${user.id}`);
    return c.json({ 
      balance: profile?.walletBalance || 0,
      coins: profile?.coins || 0 
    });
  } catch (error) {
    console.log('Balance fetch error:', error);
    return c.json({ error: 'Failed to fetch balance' }, 500);
  }
});

// Add funds to wallet
app.post('/make-server-ec1cbc42/wallet/add-funds', async (c) => {
  try {
    const user = await getUserFromToken(c.req.header('Authorization'));
    if (!user) return c.json({ error: 'Unauthorized' }, 401);

    const { amount } = await c.req.json();
    const profile = await kv.get(`user:${user.id}`);
    
    const newBalance = (profile?.walletBalance || 0) + amount;
    await kv.set(`user:${user.id}`, { ...profile, walletBalance: newBalance });

    // Log transaction
    const txId = `tx:${Date.now()}:${user.id}`;
    await kv.set(txId, {
      userId: user.id,
      type: 'add_funds',
      amount,
      timestamp: new Date().toISOString()
    });

    return c.json({ balance: newBalance });
  } catch (error) {
    console.log('Add funds error:', error);
    return c.json({ error: 'Failed to add funds' }, 500);
  }
});

// Transfer funds
app.post('/make-server-ec1cbc42/wallet/transfer', async (c) => {
  try {
    const user = await getUserFromToken(c.req.header('Authorization'));
    if (!user) return c.json({ error: 'Unauthorized' }, 401);

    const { recipientEmail, amount } = await c.req.json();
    
    // Find recipient
    const users = await kv.getByPrefix('user:');
    const recipient = users.find((u: any) => u.email === recipientEmail);
    if (!recipient) return c.json({ error: 'Recipient not found' }, 404);

    const senderProfile = await kv.get(`user:${user.id}`);
    if (senderProfile.walletBalance < amount) {
      return c.json({ error: 'Insufficient funds' }, 400);
    }

    // Update balances
    await kv.set(`user:${user.id}`, {
      ...senderProfile,
      walletBalance: senderProfile.walletBalance - amount
    });

    await kv.set(`user:${recipient.id}`, {
      ...recipient,
      walletBalance: (recipient.walletBalance || 0) + amount
    });

    return c.json({ success: true });
  } catch (error) {
    console.log('Transfer error:', error);
    return c.json({ error: 'Transfer failed' }, 500);
  }
});

// ============ VENDOR ROUTES ============

// Get all vendors by category
app.get('/make-server-ec1cbc42/vendors/:category', async (c) => {
  try {
    const category = c.req.param('category');
    const vendors = await kv.getByPrefix(`vendor:${category}:`);
    return c.json({ vendors });
  } catch (error) {
    console.log('Vendors fetch error:', error);
    return c.json({ error: 'Failed to fetch vendors' }, 500);
  }
});

// Get vendor details
app.get('/make-server-ec1cbc42/vendor/:id', async (c) => {
  try {
    const id = c.req.param('id');
    const vendor = await kv.get(`vendor:${id}`);
    if (!vendor) return c.json({ error: 'Vendor not found' }, 404);
    return c.json({ vendor });
  } catch (error) {
    console.log('Vendor fetch error:', error);
    return c.json({ error: 'Failed to fetch vendor' }, 500);
  }
});

// ============ ORDER ROUTES ============

// Create order
app.post('/make-server-ec1cbc42/orders', async (c) => {
  try {
    const user = await getUserFromToken(c.req.header('Authorization'));
    if (!user) return c.json({ error: 'Unauthorized' }, 401);

    const orderData = await c.req.json();
    const orderId = `order:${Date.now()}:${user.id}`;
    
    const order = {
      id: orderId,
      userId: user.id,
      ...orderData,
      status: 'pending',
      createdAt: new Date().toISOString()
    };

    await kv.set(orderId, order);

    // Process payment if wallet
    if (orderData.paymentMethod === 'wallet') {
      const profile = await kv.get(`user:${user.id}`);
      const coinsUsed = orderData.coinsUsed || 0;
      const totalAmount = orderData.total - (coinsUsed * 0.001); // 1 coin = 0.001 IQD
      
      if (profile.walletBalance < totalAmount) {
        return c.json({ error: 'Insufficient wallet balance' }, 400);
      }

      await kv.set(`user:${user.id}`, {
        ...profile,
        walletBalance: profile.walletBalance - totalAmount,
        coins: profile.coins - coinsUsed
      });
    }

    return c.json({ order });
  } catch (error) {
    console.log('Order creation error:', error);
    return c.json({ error: 'Failed to create order' }, 500);
  }
});

// Get user orders
app.get('/make-server-ec1cbc42/orders', async (c) => {
  try {
    const user = await getUserFromToken(c.req.header('Authorization'));
    if (!user) return c.json({ error: 'Unauthorized' }, 401);

    const allOrders = await kv.getByPrefix('order:');
    const userOrders = allOrders.filter((order: any) => order.userId === user.id);
    
    return c.json({ orders: userOrders.sort((a: any, b: any) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )});
  } catch (error) {
    console.log('Orders fetch error:', error);
    return c.json({ error: 'Failed to fetch orders' }, 500);
  }
});

// Update order status
app.put('/make-server-ec1cbc42/orders/:id', async (c) => {
  try {
    const id = c.req.param('id');
    const { status, driverId, location } = await c.req.json();
    
    const order = await kv.get(id);
    if (!order) return c.json({ error: 'Order not found' }, 404);

    const updatedOrder = { 
      ...order, 
      status,
      ...(driverId && { driverId }),
      ...(location && { currentLocation: location }),
      updatedAt: new Date().toISOString()
    };

    await kv.set(id, updatedOrder);
    return c.json({ order: updatedOrder });
  } catch (error) {
    console.log('Order update error:', error);
    return c.json({ error: 'Failed to update order' }, 500);
  }
});

// ============ DRIVER ROUTES ============

// Get available orders for drivers
app.get('/make-server-ec1cbc42/driver/available-orders', async (c) => {
  try {
    const user = await getUserFromToken(c.req.header('Authorization'));
    if (!user) return c.json({ error: 'Unauthorized' }, 401);

    const allOrders = await kv.getByPrefix('order:');
    const availableOrders = allOrders.filter((order: any) => 
      order.status === 'pending' || order.status === 'confirmed'
    );
    
    return c.json({ orders: availableOrders });
  } catch (error) {
    console.log('Available orders fetch error:', error);
    return c.json({ error: 'Failed to fetch available orders' }, 500);
  }
});

// Accept order (driver)
app.post('/make-server-ec1cbc42/driver/accept-order', async (c) => {
  try {
    const user = await getUserFromToken(c.req.header('Authorization'));
    if (!user) return c.json({ error: 'Unauthorized' }, 401);

    const { orderId } = await c.req.json();
    const order = await kv.get(orderId);
    
    if (!order) return c.json({ error: 'Order not found' }, 404);
    if (order.driverId) return c.json({ error: 'Order already assigned' }, 400);

    const updatedOrder = {
      ...order,
      driverId: user.id,
      status: 'accepted',
      acceptedAt: new Date().toISOString()
    };

    await kv.set(orderId, updatedOrder);
    return c.json({ order: updatedOrder });
  } catch (error) {
    console.log('Accept order error:', error);
    return c.json({ error: 'Failed to accept order' }, 500);
  }
});

// Update driver location
app.post('/make-server-ec1cbc42/driver/location', async (c) => {
  try {
    const user = await getUserFromToken(c.req.header('Authorization'));
    if (!user) return c.json({ error: 'Unauthorized' }, 401);

    const { lat, lng, status } = await c.req.json();
    
    await kv.set(`driver:location:${user.id}`, {
      userId: user.id,
      lat,
      lng,
      status, // online, offline, busy
      updatedAt: new Date().toISOString()
    });

    return c.json({ success: true });
  } catch (error) {
    console.log('Location update error:', error);
    return c.json({ error: 'Failed to update location' }, 500);
  }
});

// Get all active drivers (for map)
app.get('/make-server-ec1cbc42/drivers/active', async (c) => {
  try {
    const drivers = await kv.getByPrefix('driver:location:');
    const activeDrivers = drivers.filter((d: any) => d.status === 'online');
    return c.json({ drivers: activeDrivers });
  } catch (error) {
    console.log('Active drivers fetch error:', error);
    return c.json({ error: 'Failed to fetch active drivers' }, 500);
  }
});

// ============ CHAT ROUTES ============

// Send message
app.post('/make-server-ec1cbc42/chat/send', async (c) => {
  try {
    const user = await getUserFromToken(c.req.header('Authorization'));
    if (!user) return c.json({ error: 'Unauthorized' }, 401);

    const { conversationId, message, recipientId } = await c.req.json();
    
    const msgId = `msg:${conversationId}:${Date.now()}`;
    await kv.set(msgId, {
      conversationId,
      senderId: user.id,
      recipientId,
      message,
      timestamp: new Date().toISOString(),
      read: false
    });

    return c.json({ success: true, messageId: msgId });
  } catch (error) {
    console.log('Send message error:', error);
    return c.json({ error: 'Failed to send message' }, 500);
  }
});

// Get conversation messages
app.get('/make-server-ec1cbc42/chat/:conversationId', async (c) => {
  try {
    const user = await getUserFromToken(c.req.header('Authorization'));
    if (!user) return c.json({ error: 'Unauthorized' }, 401);

    const conversationId = c.req.param('conversationId');
    const messages = await kv.getByPrefix(`msg:${conversationId}:`);
    
    return c.json({ messages: messages.sort((a: any, b: any) => 
      new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
    )});
  } catch (error) {
    console.log('Messages fetch error:', error);
    return c.json({ error: 'Failed to fetch messages' }, 500);
  }
});

// ============ GAMES & COINS ============

// Award coins for game/activity
app.post('/make-server-ec1cbc42/coins/award', async (c) => {
  try {
    const user = await getUserFromToken(c.req.header('Authorization'));
    if (!user) return c.json({ error: 'Unauthorized' }, 401);

    const { amount, reason } = await c.req.json();
    const profile = await kv.get(`user:${user.id}`);
    
    const newCoins = (profile?.coins || 0) + amount;
    await kv.set(`user:${user.id}`, { ...profile, coins: newCoins });

    return c.json({ coins: newCoins });
  } catch (error) {
    console.log('Award coins error:', error);
    return c.json({ error: 'Failed to award coins' }, 500);
  }
});

// ============ PLUS+ MEMBERSHIP ============

// Upgrade to Plus+
app.post('/make-server-ec1cbc42/plus/upgrade', async (c) => {
  try {
    const user = await getUserFromToken(c.req.header('Authorization'));
    if (!user) return c.json({ error: 'Unauthorized' }, 401);

    const { paymentMethod } = await c.req.json();
    const profile = await kv.get(`user:${user.id}`);
    
    const plusCost = 5000; // 5000 IQD
    
    if (paymentMethod === 'wallet' && profile.walletBalance < plusCost) {
      return c.json({ error: 'Insufficient balance' }, 400);
    }

    if (paymentMethod === 'wallet') {
      await kv.set(`user:${user.id}`, {
        ...profile,
        isPlusUser: true,
        walletBalance: profile.walletBalance - plusCost,
        coins: profile.coins + 500 // Bonus coins
      });
    }

    return c.json({ success: true });
  } catch (error) {
    console.log('Plus upgrade error:', error);
    return c.json({ error: 'Failed to upgrade to Plus+' }, 500);
  }
});

// ============ SEED DATA ============
app.post('/make-server-ec1cbc42/seed', async (c) => {
  try {
    // Seed restaurants
    const restaurants = [
      {
        id: 'restaurant:1',
        name: 'Baghdad Grill',
        category: 'restaurant',
        rating: 4.5,
        deliveryTime: '25-35 min',
        deliveryFee: 1000,
        image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4',
        cuisine: 'Middle Eastern',
        location: { lat: 33.3152, lng: 44.3661 }
      },
      {
        id: 'restaurant:2',
        name: 'Al-Mansour Cafe',
        category: 'restaurant',
        rating: 4.8,
        deliveryTime: '20-30 min',
        deliveryFee: 1500,
        image: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5',
        cuisine: 'Iraqi',
        location: { lat: 33.3128, lng: 44.3774 }
      }
    ];

    // Seed pharmacies
    const pharmacies = [
      {
        id: 'pharmacy:1',
        name: 'Shifa Pharmacy',
        category: 'pharmacy',
        rating: 4.7,
        deliveryTime: '15-25 min',
        deliveryFee: 500,
        image: 'https://images.unsplash.com/photo-1576602976047-174e57a47881',
        location: { lat: 33.3200, lng: 44.3700 }
      }
    ];

    // Seed markets
    const markets = [
      {
        id: 'market:1',
        name: 'Fresh Market',
        category: 'market',
        rating: 4.6,
        deliveryTime: '30-40 min',
        deliveryFee: 2000,
        image: 'https://images.unsplash.com/photo-1542838132-92c53300491e',
        location: { lat: 33.3100, lng: 44.3600 }
      }
    ];

    const allVendors = [...restaurants, ...pharmacies, ...markets];
    
    for (const vendor of allVendors) {
      await kv.set(vendor.id, vendor);
    }

    return c.json({ success: true, message: 'Seed data created' });
  } catch (error) {
    console.log('Seed error:', error);
    return c.json({ error: 'Failed to seed data' }, 500);
  }
});

Deno.serve(app.fetch);
