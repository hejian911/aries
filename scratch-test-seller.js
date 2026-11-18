const dotenv = require('dotenv');
dotenv.config();

const prisma = require('./packages/database/prisma').default;
const redis = require('./packages/database/redis').default;
const bcrypt = require('bcrypt');

async function runTests() {
  console.log('====================================================');
  console.log('🚀 STARTING FULL STACK CREATE SELLER FEATURE TEST');
  console.log('====================================================\n');

  let passed = 0;
  let failed = 0;

  function assert(condition, message) {
    if (condition) {
      console.log(`  ✅ PASS: ${message}`);
      passed++;
    } else {
      console.error(`  ❌ FAIL: ${message}`);
      failed++;
    }
  }

  // TEST 1: Database & Redis Connectivity
  console.log('[STEP 1] Testing Database & Cache Connectivity');
  try {
    await prisma.$connect();
    assert(true, 'MongoDB connected successfully via Prisma');
  } catch (err) {
    assert(false, `MongoDB connection failed: ${err.message}`);
  }

  try {
    const ping = await redis.ping();
    assert(ping === 'PONG', 'Redis connected successfully');
  } catch (err) {
    assert(false, `Redis connection failed: ${err.message}`);
  }

  // TEST 2: Validation Registration Data for Seller
  console.log('\n[STEP 2] Testing Seller Registration Validation Rules');
  const { validationRegistrationData } = require('./apps/auth-service/src/utils/auth.helper');

  try {
    // Missing phone_number should fail for seller
    validationRegistrationData(
      { name: 'Test Seller', email: 'valid@seller.com', password: 'Password123!' },
      'seller'
    );
    assert(false, 'Should reject seller registration without phone_number or country');
  } catch (err) {
    assert(err.message.includes('Missing required fields for user type: seller'), 'Rejects seller registration missing phone_number/country');
  }

  try {
    // Valid seller registration payload should pass
    validationRegistrationData(
      { name: 'Test Seller', email: 'valid@seller.com', password: 'Password123!', phone_number: '+61412345678', country: 'Australia' },
      'seller'
    );
    assert(true, 'Accepts complete seller registration payload with phone_number & country');
  } catch (err) {
    assert(false, `Should accept valid seller registration: ${err.message}`);
  }

  // TEST 3: Full Stack Seller Creation Flow with OTP & Persistence
  console.log('\n[STEP 3] Testing Create Seller Execution & Database Persistence');
  const testEmail = `seller.test.${Date.now()}@example.com`;
  const testOtp = '123456';
  const testPassword = 'SecureSellerPass123!';
  const testPhone = '+61412345678';
  const testName = 'Jane E-Commerce';
  const testCountry = 'Australia';

  try {
    // Clean up any pre-existing keys in Redis
    await redis.del(`otp:${testEmail}`);
    await redis.del(`otp_lock:${testEmail}`);

    // Mock setting the OTP in Redis as sendOtp would do
    await redis.set(`otp:${testEmail}`, testOtp, 'EX', 300);
    const storedOtp = await redis.get(`otp:${testEmail}`);
    assert(storedOtp === testOtp, 'OTP successfully stored and retrieved from Redis');

    // Instantiate AppService directly to test business logic
    const { AppService } = require('./apps/auth-service/src/app/auth.service');
    const authService = new AppService();

    // Call createSeller
    const sellerPayload = {
      body: {
        name: testName,
        email: testEmail,
        password: testPassword,
        phone_number: testPhone,
        country: testCountry,
        otp: testOtp,
      },
    };

    const result = await authService.createSeller(sellerPayload);

    assert(result.message === 'Seller account created successfully', 'createSeller returns success message');
    assert(result.seller && result.seller.email === testEmail, 'createSeller returns correct seller email');
    assert(result.seller.phone_number === testPhone, 'createSeller stores correct phone_number');
    assert(result.user && result.user.role === 'SELLER', 'Created user has role SELLER');

    // TEST 4: Database Verification directly from MongoDB via Prisma
    console.log('\n[STEP 4] Verifying Relational Integrity in Database');
    const dbUser = await prisma.user.findUnique({
      where: { email: testEmail },
      include: { seller: true },
    });

    assert(dbUser !== null, 'User record created in users collection');
    assert(dbUser.role === 'SELLER', 'User role is correctly set to SELLER in DB');
    assert(dbUser.seller !== null, 'Seller record is linked to User in sellers collection');
    assert(dbUser.seller.userId === dbUser.id, 'Seller.userId correctly foreign-keyed to User.id');
    assert(dbUser.seller.phone_number === testPhone, 'Seller phone_number accurately persisted in DB');

    // Verify password was securely hashed with bcrypt
    const passwordMatch = await bcrypt.compare(testPassword, dbUser.password);
    assert(passwordMatch, 'Password securely hashed and matches original password via bcrypt');

    // TEST 5: Verify Duplicate Protection
    console.log('\n[STEP 5] Testing Duplicate Protection');
    try {
      await authService.createSeller(sellerPayload);
      assert(false, 'Should prevent duplicate seller creation with same email');
    } catch (err) {
      assert(err.message.includes('already exists'), 'Rejects duplicate seller email gracefully');
    }

    // TEST 6: Clean up test records
    console.log('\n[STEP 6] Cleaning up test records from DB & Cache');
    await prisma.seller.deleteMany({ where: { email: testEmail } });
    await prisma.user.deleteMany({ where: { email: testEmail } });
    await redis.del(`otp:${testEmail}`);
    await redis.del(`otp_lock:${testEmail}`);
    assert(true, 'Test records cleaned up successfully');

  } catch (err) {
    assert(false, `Create seller test failed: ${err.message}\n${err.stack}`);
  } finally {
    await prisma.$disconnect();
    redis.disconnect();
  }

  console.log('\n====================================================');
  console.log(`📊 TEST SUMMARY: ${passed} PASSED, ${failed} FAILED`);
  console.log('====================================================\n');

  process.exit(failed > 0 ? 1 : 0);
}

runTests();
