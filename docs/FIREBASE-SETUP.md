# Firebase setup for DAR

The DAR browser app uses Firebase Authentication and Cloud Firestore for accounts,
profiles, published property listings, and booking requests. The separate WASL
worker/server integrations in this repository still use Supabase; this setup does
not migrate those systems.

## Configure the Firebase Web app

1. In the existing Firebase project, register a Web app and enable **Email/Password**
   in Authentication.
2. Copy the Web app's `apiKey`, `authDomain`, `projectId`, and `appId` into
   `public/firebase-config.js`. These client configuration values are public;
   never put a service-account key in the website.
3. Create the Cloud Firestore database, then deploy the repository's
   `firestore.rules` to that project. Review the target project and rules before
   deployment; do not use production data for initial testing.
4. Add the local development and production hostnames to Firebase Authentication's
   authorized domains.

## Firestore collections

- `profiles/{uid}`: `user_id`, `email`, `display_name`, `created_at`, `updated_at`.
  The account owner alone can read or update this document.
- `properties/{propertyId}`: `owner_id`, `title`, `location`, `type`, `tags`,
  `guests`, `beds`, `baths`, `price`, `currency`, `rating`, `image`, `label`,
  `description`, `status`, `created_at`, `updated_at`. Public queries must filter
  on `status == "published"`. Owners create drafts; listing documents need the
  same field names used by the UI.
- `bookings/{bookingId}`: `guest_id`, `property_ref`, `check_in`, `check_out`,
  `guest_count`, `customer_note`, `status`, `created_at`, `updated_at`. Guests can
  create requests for published properties and read their own requests; property
  owners can read and respond to requests for their listings.

The interface's sample listings are shown only when Firebase is not configured.
Once configured, the listing cards are loaded from Firestore. A booking request is
not an availability check, confirmed booking, or payment. Test Authentication and
rules using a separate Firebase project before enabling real users.
