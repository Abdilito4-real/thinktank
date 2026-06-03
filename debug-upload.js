// Property Image Upload Debugger (IMPROVED)
// Run this in browser console to diagnose upload issues
// This script is now globally accessible - supabase is exposed from admin.html

async function debugPropertyUpload() {
    console.clear();
    console.log('🔍 PROPERTY IMAGE UPLOAD DEBUGGER\n');
    console.log('='.repeat(50));
    
    // Wait a moment for modules to load
    await new Promise(r => setTimeout(r, 500));
    
    // Check 1: Supabase client
    console.log('\n✓ CHECK 1: Supabase Client');
    if (!window.supabase) {
        console.error('❌ Supabase not found on window object');
        console.error('   Trying alternative method...');
        
        if (typeof supabase !== 'undefined') {
            console.log('✅ Found supabase in scope (may have limited access)');
        } else {
            console.error('❌ Supabase not accessible');
            console.log('\n💡 FIX: Reload the page');
            return;
        }
    } else {
        console.log('✅ Supabase client available');
    }
    
    const client = window.supabase;
    
    // Check 2: Storage available
    console.log('\n✓ CHECK 2: Storage API');
    if (!client || !client.storage) {
        console.error('❌ Storage API not available');
        console.log('\n💡 SOLUTIONS:');
        console.log('1. Refresh the page (F5)');
        console.log('2. Wait 2-3 seconds for page to fully load');
        console.log('3. Run this script again');
        console.log('4. Or check: console.log(window.supabase)');
        return;
    }
    console.log('✅ Storage API available');
    
    // Check 3: List buckets
    console.log('\n✓ CHECK 3: Storage Buckets');
    try {
        const { data: buckets, error: bucketsError } = await client.storage.listBuckets();
        
        if (bucketsError) {
            console.error('❌ Cannot list buckets:', bucketsError.message);
            console.log('\n💡 This usually means:');
            console.log('• You\'re not logged in as admin');
            console.log('• Or your session expired');
            console.log('\n✅ FIX: Log out and back in');
            return;
        }
        
        console.log(`✅ Found ${buckets.length} bucket(s):`);
        buckets.forEach(b => {
            console.log(`   ${b.public ? '🌐' : '🔒'} ${b.name} (public: ${b.public})`);
        });
        
        // Check for property-images
        const hasBucket = buckets.some(b => b.name === 'property-images');
        if (!hasBucket) {
            console.error('\n❌ "property-images" bucket NOT FOUND');
            console.log('\n📝 CREATE IT NOW:');
            console.log('1. Go to https://app.supabase.com/');
            console.log('2. Select your project');
            console.log('3. Click Storage → New bucket');
            console.log('4. Name: property-images');
            console.log('5. Toggle "Make it public" ON');
            console.log('6. Create bucket');
            return;
        }
        
        const bucket = buckets.find(b => b.name === 'property-images');
        console.log(`✅ "property-images" bucket found!`);
        console.log(`   Public: ${bucket.public ? '✅ YES' : '❌ NO'}`);
        
        if (!bucket.public) {
            console.error('\n⚠️ Bucket exists but is NOT public!');
            console.log('Fix: Storage → property-images → Settings → Toggle "Make it public"');
            return;
        }
        
    } catch (err) {
        console.error('❌ Error checking buckets:', err.message);
        return;
    }
    
    // Check 4: Test file upload
    console.log('\n✓ CHECK 4: Upload Test');
    try {
        const testFile = new File(['test'], 'debug-test.txt', { type: 'text/plain' });
        const testName = `test-${Date.now()}.txt`;
        
        console.log(`Uploading test file: ${testName}`);
        
        const { data: uploadData, error: uploadError } = await client.storage
            .from('property-images')
            .upload(testName, testFile);
        
        if (uploadError) {
            console.error('❌ Upload failed:', uploadError.message);
            console.error('   Status:', uploadError.status);
            
            if (uploadError.message.includes('Unauthorized')) {
                console.log('\n💡 FIX: Configure bucket policies');
                console.log('Go to: https://app.supabase.com/');
                console.log('Storage → property-images → Policies');
                console.log('\nAdd these 3 policies for authenticated users:');
                console.log('1. SELECT (allow read)');
                console.log('2. INSERT (allow write)');
                console.log('3. DELETE (allow delete)');
                console.log('\nOR run this SQL:');
                console.log('CREATE POLICY "prop-insert" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = "property-images");');
                console.log('CREATE POLICY "prop-select" ON storage.objects FOR SELECT TO authenticated USING (bucket_id = "property-images");');
                console.log('CREATE POLICY "prop-delete" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = "property-images");');
            } else if (uploadError.message.includes('entity too large')) {
                console.log('\n💡 File is too large (max 5MB)');
            } else {
                console.log('\n💡 Unknown error. Details:', uploadError);
            }
            return;
        }
        
        console.log('✅ Upload successful!');
        console.log(`   File path: ${uploadData.path}`);
        
        // Get public URL
        const { data: url } = client.storage
            .from('property-images')
            .getPublicUrl(testName);
        
        console.log(`✅ Public URL: ${url.publicUrl}`);
        
        // Cleanup
        await client.storage.from('property-images').remove([testName]);
        console.log('✅ Test file cleaned up');
        
    } catch (err) {
        console.error('❌ Upload test error:', err.message);
        console.error('   Stack:', err.stack);
        return;
    }
    
    // All checks passed
    console.log('\n' + '='.repeat(50));
    console.log('✅ ALL CHECKS PASSED!\n');
    console.log('🚀 YOUR SETUP IS READY FOR IMAGE UPLOADS!\n');
    console.log('NEXT STEPS:');
    console.log('1. Go to Admin → Properties → Add Property');
    console.log('2. Fill in property details');
    console.log('3. Drag/drop images or click to select');
    console.log('4. Click "Save Property"');
    console.log('5. Watch console for upload progress');
    console.log('6. Images should upload successfully!');
    console.log('\n📊 If upload still fails:');
    console.log('• Check console (F12) for detailed error messages');
    console.log('• Run this script again to verify bucket setup');
    console.log('• Look for "❌ Upload failed:" message');
    console.log('='.repeat(50));
}

// Run it
console.log('Starting upload debugger... (waiting for page to load)');
debugPropertyUpload().catch(err => {
    console.error('Debugger error:', err);
});
