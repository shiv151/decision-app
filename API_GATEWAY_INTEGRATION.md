# API Gateway Integration Guide

## Overview
Your React application is now configured to use the existing `apiGateway.js` library for making API calls. The API Gateway is loaded globally before your main application starts.

## Files Modified

### 1. `index.html`
- Added: `<script src="/apiGateway.js"></script>` to load the API Gateway library globally
- This makes the `APIGateway` class available throughout your application

### 2. `src/pages/Index.tsx`
- Imported the existing `environment` configuration
- Added type declaration for APIGateway
- Implemented initialization and test call on component mount
- The test call demonstrates how to use the search API

## How to Use the API Gateway

### Basic Initialization

```typescript
// Create instance
const apiGateway = new APIGateway();

// Configure
apiGateway.config({
  logging: true,          // Enable logging for debugging
  networkDriver: 'FETCH', // Use Fetch API
  storage: 'sessionStorage',
  enableStorageEncryption: false
});
```

### Making API Calls

#### Using `doPostByUrl` Method

```typescript
// Prepare search parameters
const searchParams = {
  page: 1,
  limit: 10,
  sortBy: 'created_at',
  sortOrder: 'desc'
};

// Build query string
const queryString = new URLSearchParams(searchParams).toString();
const endpoint = `/VAHANA-DAMS/dams/v1/assets/search?${queryString}`;

// Request body
const requestBody = {
  basicSearchKey: 'your search text'
};

// Custom headers
const customHeaders = {
  custom_headers: JSON.stringify({
    'Content-type': 'application/json',
    actor_ref: userDetails?.userId || '',
  }),
  loginid: userDetails?.id || '',
};

// Make the API call
const result = await apiGateway.doPostByUrl(
  environment,        // Environment configuration
  requestBody,        // Request body
  customHeaders,      // Custom headers
  endpoint,           // API endpoint
  false,              // callbackOrTimeOut
  '',                 // callbackUid
  true                // hasDynamicRouter
);
```

## Current Implementation in Index.tsx

On page load, the Index component:

1. ✅ Checks if APIGateway is available
2. ✅ Initializes a new instance
3. ✅ Configures the API Gateway
4. ✅ Makes a test call to the search API
5. ✅ Logs results to console
6. ✅ Handles errors gracefully

## Testing the Integration

### To test the API Gateway:

1. Open your browser's Developer Console (F12)
2. Navigate to the dashboard page
3. Check the console for these logs:
   - `[Index] API Gateway initialized successfully`
   - `[Index] Testing search API call...`
   - `[Index] API Gateway test successful: <result>`

### If you see errors:

- **"APIGateway not loaded"**: Check that `apiGateway.js` is in your public directory
- **Network errors**: Check your environment configuration in `environment.ts`
- **Authentication errors**: Ensure you have valid user details in sessionStorage

## Using in Other Components

To use the API Gateway in any component:

```typescript
import { useEffect } from 'react';
import { environment } from '../../environment';

// Declare APIGateway type
declare const APIGateway: any;

function MyComponent() {
  useEffect(() => {
    const callApi = async () => {
      const apiGateway = new APIGateway();
      apiGateway.config({
        logging: true,
        networkDriver: 'FETCH',
        storage: 'sessionStorage',
        enableStorageEncryption: false
      });

      const result = await apiGateway.doPostByUrl(
        environment,
        { /* your body */ },
        { /* your headers */ },
        '/your/endpoint',
        false,
        '',
        true
      );
      
      console.log('API Result:', result);
    };
    
    callApi();
  }, []);
  
  return <div>My Component</div>;
}
```

## Environment Configuration

Your environment is already configured in `environment.ts`:

```typescript
{
  env: "prod",
  production: false,
  envProps: {
    orgId: 'MINISTRY_OF_CULTURE-UOOFEMQHMH',
    appId: '20985175645640352863909',
    secureKey: 'z548fb8c-9d9d-4241-b1d0-c7b989372616',
    baseUrl: 'https://backend.gyanbharatam.com/router/engine/v1',
    appVersion: '0.0.1',
    platform: 'WEB',
    securityVersion: '2',
    // ... other configs
  }
}
```

## Next Steps

1. **Customize the search parameters** in Index.tsx to match your actual requirements
2. **Add error handling UI** to display errors to users
3. **Create reusable hooks** for common API calls (optional)
4. **Test with real data** once you have valid session data

## Troubleshooting

### Console shows "APIGateway is not defined"
- Ensure `apiGateway.js` is in the project root directory
- Check that the script tag is in index.html before main.tsx
- Clear browser cache and hard refresh

### API calls fail with authentication errors
- Check sessionStorage for userDetails
- Verify environment configuration
- Check network tab in DevTools for detailed error messages

### The search API returns empty or error responses
- Verify the endpoint URL is correct
- Check that all required headers are being sent
- Review the request payload structure

## Support
If you encounter issues, check:
1. Browser console for error messages
2. Network tab in DevTools for API request/response details
3. Verify environment.ts has correct credentials
