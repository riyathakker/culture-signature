export type PrivacyBlock = { text: string } | { items: string[] };

export type PrivacySubsection = { title: string; blocks: PrivacyBlock[] };

export type PrivacySection = {
  title: string;
  blocks: PrivacyBlock[];
  subsections?: PrivacySubsection[];
  contact?: { company: string; website: string; email: string; phone: string; address: string };
};

const PRIVACY_SECTIONS: PrivacySection[] = [
  {
    title: "1. Information We Collect",
    blocks: [
      { text: "Depending on how you interact with our website, we may collect the following information:" }
    ],
    subsections: [
      {
        title: "Personal Information",
        blocks: [
          { text: "When you create an account, place an order, contact us, we may collect:" },
          { items: ["Full name", "Email address", "Mobile/phone number", "Billing address", "Shipping address", "Account login information", "Order and purchase history", "Information provided when contacting our customer support"] }
        ]
      },
      {
        title: "Payment Information",
        blocks: [
          { text: "Payments made through our website may be processed by third-party payment service providers." },
          { text: "Culture Signature does not directly store your complete debit card, credit card, UPI, CVV, PIN, or banking credentials on its servers. Payment information is handled by the razorpay payment gateway in accordance with its own privacy and security practices." }
        ]
      },
      {
        title: "Automatically Collected Information",
        blocks: [
          { text: "When you browse our website, certain technical information may be automatically collected, such as:" },
          { items: ["IP address", "Browser type and version", "Device type", "Operating system", "Pages visited", "Time spent on our website", "Referring website or source", "Basic website usage and interaction information"] },
          { text: "This information may be used to improve website performance, security, and user experience." }
        ]
      }
    ]
  },
  {
    title: "2. How We Use Your Information",
    blocks: [
      { text: "We may use the information we collect to:" },
      { items: ["Process and fulfil your orders", "Deliver products to your provided address", "Process payments and refunds", "Create and manage customer accounts", "Send order confirmations and shipping updates", "Provide customer support", "Respond to enquiries and requests", "Improve our website, products, and services", "Understand customer preferences and website usage", "Prevent fraud, misuse, and unauthorized activities", "Maintain website security", "Comply with applicable legal and regulatory requirements", "Send promotional communications where permitted and where you have provided the necessary consent"] },
      { text: "We do not use your personal information for purposes unrelated to the services provided by Culture Signature unless permitted or required by applicable law." }
    ]
  },
  {
    title: "3. Marketing Communications",
    blocks: [
      { text: "If you choose to subscribe to our promotional communications, we may send you information about:" },
      { items: ["New collections", "New arrivals", "Special offers", "Discounts", "Limited-edition launches", "Exhibitions and events", "Brand updates"] },
      { text: "You may unsubscribe from promotional emails at any time by using the unsubscribe option provided in the communication or by contacting us." },
      { text: "Transactional communications, such as order confirmations, payment confirmations, shipping updates, and important account-related notifications, may still be sent when necessary to complete or manage your order." }
    ]
  },
  {
    title: "4. Cookies and Similar Technologies",
    blocks: [
      { text: "Our website may use cookies and similar technologies to provide essential website functionality and improve your browsing experience." },
      { text: "Cookies may help us:" },
      { items: ["Keep products in your shopping cart", "Maintain login sessions", "Remember preferences", "Understand website usage", "Improve website performance", "Measure the effectiveness of marketing campaigns"] },
      { text: "You may be able to control or disable cookies through your browser settings. However, disabling certain cookies may affect some website functionality." }
    ]
  },
  {
    title: "5. Sharing of Information",
    blocks: [
      { text: "We may share necessary information with trusted third-party service providers who help us operate our business, including:" },
      { items: ["Payment gateway providers", "Shipping and logistics partners", "Website hosting and infrastructure providers", "Email and communication service providers", "Analytics and website performance providers", "Customer support or technology service providers"] },
      { text: "These parties receive only the information reasonably necessary to provide their respective services." },
      { text: "We may also disclose information where required by applicable law, legal process, governmental authority, or where necessary to protect our legal rights, customers, website, or business." },
      { text: "We do not sell or rent your personal information to third parties." }
    ]
  },
  {
    title: "6. Payment Processing",
    blocks: [
      { text: "Payments on Culture Signature may be processed through third-party payment gateways." },
      { text: "When you make a payment, you may be redirected to or interact with the payment gateway's systems. Your payment information may therefore be subject to the payment provider's privacy policy and security practices." },
      { text: "Culture Signature does not request or store your UPI PIN, ATM PIN, CVV, or online banking password." }
    ]
  },
  {
    title: "7. Shipping and Delivery",
    blocks: [
      { text: "To fulfil your order, we may share necessary delivery information, including your name, phone number, and delivery address, with our logistics and shipping partners." },
      { text: "This information is used solely for purposes such as shipment processing, delivery, tracking, and resolving delivery-related issues." }
    ]
  },
  {
    title: "8. Third-Party Services and Links",
    blocks: [
      { text: "Our website may use or integrate with third-party services such as payment gateways, shipping providers, analytics services, social media platforms, authentication providers, or other technology services." },
      { text: "Our website may also contain links to third-party websites or social media pages." },
      { text: "Culture Signature is not responsible for the privacy practices, content, or security of third-party websites. We recommend reviewing their respective privacy policies before providing personal information." }
    ]
  },
  {
    title: "9. Google, Apple, or Social Login",
    blocks: [
      { text: "If you choose to create or access your Culture Signature account using a third-party authentication provider such as Google or Apple, we may receive information made available to us by that provider, such as your name, email address, and profile information permitted through the authentication process." },
      { text: "We use this information to create and manage your account and provide the requested services." }
    ]
  },
  {
    title: "10. Data Security",
    blocks: [
      { text: "We take reasonable technical and organizational measures to protect your personal information against unauthorized access, alteration, disclosure, misuse, or destruction." },
      { text: "However, no method of transmission over the internet or method of electronic storage is completely secure. Therefore, while we take reasonable steps to protect your information, we cannot guarantee absolute security." }
    ]
  },
  {
    title: "11. Data Retention",
    blocks: [
      { text: "We retain personal information only for as long as reasonably necessary to:" },
      { items: ["Provide our services", "Complete and maintain transaction records", "Provide customer support", "Comply with legal, tax, accounting, and regulatory requirements", "Resolve disputes", "Prevent fraud or misuse", "Enforce our agreements and policies"] },
      { text: "When information is no longer reasonably required, it may be deleted, anonymized, or securely disposed of, subject to applicable legal requirements." }
    ]
  },
  {
    title: "12. Your Rights and Choices",
    blocks: [
      { text: "Depending on applicable law, you may have rights regarding your personal information, including the ability to:" },
      { items: ["Request information about the personal data we process", "Request correction of inaccurate or incomplete information", "Request deletion of personal information where legally applicable", "Withdraw consent where processing is based on consent", "Opt out of promotional communications", "Raise concerns regarding the processing of your personal information"] },
      { text: "Requests relating to your personal information may be submitted using the contact details provided below." },
      { text: "We may need to verify your identity before processing certain requests in order to protect your account and personal information." }
    ]
  },
  {
    title: "13. Children's Privacy",
    blocks: [
      { text: "Our website is intended for general consumers and is not specifically directed toward children." },
      { text: "We do not knowingly collect personal information from children where such collection is prohibited by applicable law." },
      { text: "If you believe that a child has provided personal information to us improperly, please contact us so that we can take appropriate action." }
    ]
  },
  {
    title: "14. International Customers",
    blocks: [
      { text: "Culture Signature may receive orders from customers located outside India." },
      { text: "Where personal information is transferred, stored, or processed outside your country, we will take reasonable steps to handle such information in accordance with applicable laws and our contractual or operational requirements." }
    ]
  },
  {
    title: "15. Changes to This Privacy Policy",
    blocks: [
      { text: "We may update this Privacy Policy from time to time to reflect changes in our services, technology, business practices, or applicable legal requirements." },
      { text: "The updated Privacy Policy will be published on this page with a revised “Last Updated” date." },
      { text: "We encourage you to periodically review this page for the latest information about our privacy practices." }
    ]
  }
];

export const en = {
  footer: {
    sections: {
      legal: {
        title: "Legal",
      }
    }
  },
  admin: {
    overview: {
      totalRevenue: "Total Revenue",
      activeOrders: "Active Orders",
      totalCustomers: "Total Customers",
      failedLoad: "Failed to load the executive summary.",
      priorityOrders: "Priority Orders",
      noRecentOrders: "No recent orders",
      inventoryAlerts: "Inventory Alerts",
      inventorySecured: "Inventory Secured",
      lowStockUnits: "Low stock: {count} units left",
    },
    customers: {
      role: "Role",
      connoisseur: "Connoisseur",
      joined: "Joined",
      empty: "No customers found matching your criteria.",
    },
    reviews: {
      remove: "Remove Review",
      rating: "Rating",
      noComment: "No comment",
      loadError: "Failed to load reviews",
      removed: "Review removed",
      removeError: "Failed to remove review",
      total: "Total Reviews",
      avgRating: "Avg Rating",
      fiveStar: "5-Star",
      removeDescription: "This review will be permanently hidden from the product page. This cannot be undone.",
      empty: "No reviews found.",
    },
    damageReports: {
      searchPlaceholder: "Search product, customer or order ID...",
      empty: "No damage reports found.",
      loadError: "Failed to load damage reports",
      dialogDescription: "Check the photos and details, then approve or reject the report.",
      contact: "Contact",
      delivered: "Delivered",
      reported: "Reported",
      photoAlt: "Damage photo {number}",
      flagsHint: "Automatic photo checks. These are hints, not proof.",
      flags: {
        NO_CAMERA_INFO: "No camera details",
        OLD_PHOTO: "Not taken just before reporting",
        EDITING_SOFTWARE: "Edited or generated with software",
        DUPLICATE_IMAGE: "Photo used before",
        LOW_RESOLUTION: "Low resolution",
      },
      deletePhotos: "Delete Photos",
      dispatchNote: "Dispatch the replacement within 2-3 days of approval.",
      approve: "Approve",
      reject: "Reject",
      reopen: "Reopen",
      photosDeleted: "Photos were deleted after this report was resolved.",
      resolveDescription: "The damage photos will be permanently deleted from storage. This cannot be undone.",
      updated: "Damage report updated",
      updateError: "Failed to update damage report",
    },
    orders: {
      grandTotal: "Grand Total",
      confirmPayment: "Confirm Payment",
      markShipped: "Mark as Shipped",
      markDelivered: "Mark as Delivered",
      cancelOrder: "Cancel Order",
      dateRange: "Date Range",
      contact: "Contact:",
      orderComposition: "Order Composition",
      shippingLogistics: "Shipping Logistics",
      financialSummary: "Financial Summary",
      hideDetails: "Hide Details",
      viewDetails: "View Details",
      searchPlaceholder: "Search order ID or customer...",
      empty: "No orders found matching your criteria.",
      noAddress: "No address provided",
      noPhone: "No phone provided",
      shippedOn: "Shipped:",
      deliveredOn: "Delivered:",
      statusUpdated: "Order {status} successfully",
      statusUpdateError: "Failed to update order status",
    },
    waitlist: {
      title: "Waitlist",
      subscribersLabel: "Subscribers",
      subscriber: "subscriber",
      subscribers: "subscribers",
      notified: "Notified",
      sendButton: "Send launch email",
      sending: "Sending…",
      confirmTitle: "Send launch email?",
      confirmDescription: "This emails the launch announcement with a personal 10% coupon to {count} {subscribers} who haven't been notified yet. This cannot be undone.",
      confirmButton: "Send now",
      sent: "Launch email sent to {count} {subscribers}.",
      someFailed: "{count} failed - try again to retry.",
      sendFailed: "Failed to send.",
      sendError: "Failed to send launch emails.",
    },
    sidebar: {
      overview: "Overview",
      orders: "Orders",
      customers: "Customers",
      discounts: "Discounts",
      content: "Content",
      damageReports: "Damage Reports",
    },
    discounts: {
      newOffer: "New Offer",
      searchPlaceholder: "Search coupon codes...",
      filters: {
        all: "All Status",
        expired: "Expired"
      },
      types: {
        percentage: "Percentage",
        fixed: "Fixed Amount",
      },
      new: {
        title: "Create Discount",
        subtitle: "Design an exclusive offer for your patrons.",
        offerDetails: "Offer Details",
        codeHint: "Patrons will enter this code at checkout.",
        discountType: "Discount Type",
        validityScope: "Validity & Scope",
        publishing: "Publishing",
        initialStatus: "Initial Status",
        scheduled: "Scheduled",
        createOffer: "Create Offer",
        creating: "Curating...",
        createFailed: "Failed to create discount",
        createError: "Could not create the promotional offer.",
        note: "Note: Once created, coupon codes are unique identifiers for your promotions and should be handled with care to maintain the house's exclusivity.",
      },
      table: {
        usage: "Usage",
        expires: "Expires",
      },
      empty: "No promotional offers match your criteria.",
      delete: {
        title: "Deactivate Discount",
        description: "Are you sure you want to revoke the exclusive offer \"{code}\"? This action will prevent patrons from utilizing this coupon code."
      },
      dialog: {
        titleCreate: "Create New Discount",
        titleEdit: "Modify Discount",
        descCreate: "Design an exclusive offer for your most valued patrons.",
        descEdit: "Refine the terms of this exclusive offer.",
        placeholders: {
          code: "e.g., ROYAL20",
          usageLimit: "Unlimited",
        },
        validation: {
          codeRequired: "Code is required",
          valueRequired: "Value is required",
        },
        labels: {
          code: "Coupon Code",
          usageLimit: "Usage Limit",
          expiryDate: "Expiry Date",
        },
        buttons: {
          create: "Curate Offer",
          edit: "Update Offer"
        },
        messages: {
          createSuccess: "Discount created successfully.",
          updateSuccess: "Discount updated successfully.",
        }
      },
      never: "Never",
      messages: {
        deleteSuccess: "Discount deleted successfully.",
        deleteError: "Could not delete the discount.",
      },
    },
    categories: {
      newCategory: "New Category",
      empty: "No collections match your search.",
      messages: {
        deleteSuccess: "Collection removed successfully",
        deleteError: "Failed to delete collection",
        archiveSuccess: "Collection archived successfully",
        activateSuccess: "Collection activated successfully",
        statusError: "Failed to change collection status",
      },
      actions: {
        activate: "Activate",
        archive: "Archive",
      },
      delete: {
        title: "Remove Collection",
        description: "Are you sure you want to remove the collection \"{name}\"? This will soft-delete the category.",
      },
      dialog: {
        titleCreate: "Initiate Collection",
        titleEdit: "Refine Collection",
        descCreate: "Add a new category to organise your collection.",
        descEdit: "Update the thematic details of this curated collection.",
        labels: {
          name: "Collection Name",
          image: "Collection Image",
        },
        placeholders: {
          name: "e.g., Heritage Gold",
        },
        validation: {
          nameRequired: "Name is required",
        },
        buttons: {
          create: "Establish Collection",
          edit: "Update Collection"
        },
        messages: {
          createSuccess: "Collection established successfully.",
          updateSuccess: "Collection updated successfully.",
        }
      }
    },
    content: {
      addButton: "Add Exhibition",
      empty: "No exhibitions yet - add your first event",
      messages: {
        deleted: "Exhibition deleted",
        deleteError: "Failed to delete",
      },
      dialog: {
        titleCreate: "Add Exhibition / Shoot",
        titleEdit: "Edit Exhibition / Shoot",
        desc: "Add exhibitions, shoots, or pop-ups. Location opens in Google Maps.",
        labels: {
          title: "Title",
          location: "Google Maps Link",
          locationHint: "(name & city are read from the link)",
          startDate: "Start Date",
          endDate: "End Date",
          startTime: "Start Time",
          endTime: "End Time",
          images: "Images",
        },
        placeholders: {
          title: "e.g., Summer Lookbook Shoot - Jaipur",
          description: "Tell people about this event...",
          location: "Paste a Google Maps link",
        },
        messages: {
          updated: "Exhibition updated",
          added: "Exhibition added",
        },
      },
      delete: {
        title: "Delete Exhibition",
        description: "Are you sure you want to delete \"{title}\"?",
      },
      viewOnMap: "View on map",
    },
    products: {
      newProduct: "New Product",
      bulkUpload: "Bulk Upload",
      searchPlaceholder: "Search masterpieces...",
      noResults: "No masterpieces match your current search criteria.",
      doubleClick: "Double click to edit",
      columns: {
        price: "Final Price",
      },
      status: {
        allStock: "All Stock",
      },
      categories: {
        all: "All Categories",
      },
      delete: {
        title: "Remove Masterpiece",
        description: "Are you sure you want to remove this product from the catalog? This action cannot be undone.",
        success: "Masterpiece removed from the catalog.",
      },
      messages: {
        updateSuccess: "{field} updated",
        updateError: "Failed to update",
        featuredSuccess: "Marked as Featured",
        unfeaturedSuccess: "Removed from Featured",
      },
      form: {
        titleCreate: "New Masterpiece",
        titleEdit: "Refine Masterpiece",
        subtitleEdit: "Update the details of this product.",
        name: "Product Name",
        namePlaceholder: "e.g., Aurelia Diamond Ring",
        descriptionPlaceholder: "Describe the inspiration, materials, and craftsmanship...",
        selectCategory: "Select Category",
        finalPrice: "Final Price (₹)",
        discountPercent: "Discount (%)",
        actualPrice: "Actual Price (before discount)",
        stockCount: "Stock Count",
        initialStock: "Initial Stock",
        featured: "Featured Product",
        featuredHint: "Show in featured collection",
        limitedDrop: "Limited Drop",
        limitedDropHint: "Highlight as limited / scarce piece",
        preserving: "Preserving...",
        update: "Update Masterpiece",
        publish: "Publish Masterpiece",
        discardChanges: "Discard Changes",
        discardDraft: "Discard Draft",
        loadProductError: "Failed to load masterpiece details",
        loadCategoriesError: "Failed to load categories",
        updateSuccess: "Masterpiece updated successfully",
        createSuccess: "Masterpiece added to collection successfully",
        updateError: "Failed to update product",
        createError: "Failed to add product",
      },
      colors: {
        enable: "Add color variants",
        enableHint: "Turn on to add color variants, each with its own images.",
        single: "color",
        plural: "colors",
        defaultName: "Color {n}",
        empty: "No color variants added. Click \"Add\" to create one with its own images. Price is shared across all colors.",
        pick: "Pick color - name auto-fills",
        second: "Second color",
        removeSecond: "Remove second color",
        addSecond: "Add a second color (two-tone)",
        namePlaceholder: "Color name (e.g. Midnight Black)",
        remove: "Remove this color",
        images: "Images for this color",
      },
      bulk: {
        applyAll: "Apply Same Value to All Rows",
        applyBtn: "Apply to All",
        labels: {
          name: "Name",
          price: "Price (₹)",
          discount: "Discount (₹)",
          description: "Description (optional)",
          categoryRequired: "Category *",
          priceRequired: "Price (₹) *",
          discountShort: "Disc (₹)",
          poolImageAssign: "Click to assign - max 4 per product",
        },
        placeholders: {
          sameForAll: "Same for all",
          productName: "Product name *",
          select: "Select",
        },
        imagePool: {
          title: "Image Pool",
          imageCount: "image",
          imagesCount: "images",
          description: "Upload all your product images here at once, then assign them to individual products below.",
          dropzoneActive: "Drop images here",
          dropzoneInactive: "Click or drag to upload multiple images",
          dropzoneNote: "JPEG, PNG, WebP - no limit",
          tabPool: "From Pool",
          tabDirect: "Upload Direct",
          emptyPool: "No images in pool yet. Upload images to the pool above, then select them here.",
        },
        buttons: {
          addAnother: "Add Another Product",
          uploading: "Uploading...",
        },
        stats: {
          published: "published",
          failed: "failed",
        },
        toast: {
          applySuccess: "Applied to all pending rows.",
          missingFields: "Fill in Name, Price, and Category for at least one product.",
          uploadSuccessSingle: "1 product published successfully.",
          uploadSuccessPlural: "{count} products published successfully.",
          uploadFailSingle: "1 product failed. Review errors below.",
          uploadFailPlural: "{count} products failed. Review errors below.",
          imagesAddedSingle: "1 image added to pool.",
          imagesAddedPlural: "{count} images added to pool.",
          imagesUploadFailed: "Some images failed to upload.",
          maxImages: "Max 4 images per product.",
          failed: "Failed",
        }
      },
      uncategorized: "Uncategorized",
    }
  },
  auth: {
    login: {
      title: "Great to have you back!",
      description: "Enter your details to access your account.",
      submit: "Sign in to your account",
      remember: "Remember",
      forgotPassword: "Forgot password?",
      newToBrand: "New to Culture Signature?",
      createAccount: "Create an Account",
      error: "Invalid email or password",
      eyebrow: "Welcome back",
      editorial: "Welcome back to\nthe world of fine luxury.",
    },
    signup: {
      title: "Join Our Community",
      description: "Create your account for exclusive collection updates.",
      submit: "Create account",
      autoLoginError: "Account created, but there was an error signing you in. Please login manually.",
      fullNamePlaceholder: "Enter your name",
      eyebrow: "New member",
      editorial: "Begin your journey\ninto timeless elegance.",
      sendCode: "Send verification code",
      codeSent: "Verification code sent to your email.",
      codeLabel: "Verification code",
      codeHint: "Enter the 6-digit code sent to your email",
      resend: "Resend code",
      resendIn: "Resend in {seconds}s",
      nameRequired: "Please enter your full name.",
      passwordTooShort: "Password must be at least {min} characters.",
      codeIncomplete: "Enter the 6-digit code we emailed you.",
    },
    forgotPassword: {
      title: "Reset Password",
      description: "Enter your email to receive a reset link.",
      submit: "Send Reset Link",
      backToLogin: "Back to Sign In",
      eyebrow: "Account recovery",
      sentTitle: "Check your email",
      sent: "If an account exists for {email}, we've sent a link to reset your password. It expires in 30 minutes.",
      sentHint: "Didn't get it? Check your spam folder, or try again in a minute.",
      resend: "Send again",
    },
    resetPassword: {
      title: "Choose a new password",
      description: "Pick a password you haven't used before.",
      newPassword: "New password",
      confirmPassword: "Confirm password",
      confirmPlaceholder: "Re-enter your password",
      submit: "Update password",
      mismatch: "Passwords don't match.",
      missingToken: "This reset link is incomplete. Please request a new one.",
      success: "Password updated. Please sign in with your new password.",
      requestNew: "Request a new link",
    },
    common: {
      email: "Email",
      passwordRequired: "Please enter your password.",
      sessionExpired: "Your session expired. Please sign in again to continue.",
      emailPlaceholder: "name@example.com",
      password: "Password",
      passwordPlaceholder: "Enter your password",
      showPassword: "Show password",
      hidePassword: "Hide password",
      processing: "Processing...",
      or: "or",
      continueWithGoogle: "Continue with Google",
      signInFailed: "We couldn't sign you in. Please try again, or use your email and password.",
      brandTagline: "Culture Signature by Jalpa Thakkar",
    },
    passwordStrength: {
      tooShort: "Too short",
      weak: "Weak",
      fair: "Fair",
      good: "Good",
      strong: "Strong",
    },
  },
  account: {
    orders: {
      heading: "Order History",
      emptyDescription: "No orders yet. Start shopping!",
      allOrders: "All Orders",
      yourItems: "Your Items ({count})",
      priceBreakdown: "Price Breakdown",
      shippingAddress: "Shipping Address",
      emptyTitle: "No orders yet",
      notFound: "Order not found",
      backToOrders: "Back to Orders",
      placedOn: "Placed On",
      itemSingular: "item",
      itemPlural: "items",
      qty: "Qty",
      yourReview: "Your review",
      hide: "Hide",
      details: "Details",
      status: {
        pending: "Pending",
        paid: "Paid",
        shipped: "Shipped",
        delivered: "Delivered",
        cancelled: "Cancelled",
      },
      tracker: {
        placed: "Order Placed",
        paid: "Payment Confirmed",
        cancelled: "Order Cancelled",
        cancelledDesc: "This order has been cancelled. If you have any questions, please contact support.",
        current: "Current",
      },
    },
    addresses: {
      heading: "Saved Addresses",
      emptyDescription: "Add and manage your delivery addresses.",
      emptyTitle: "No saved addresses",
      addNew: "Add New",
      addTitle: "Add New Address",
      editTitle: "Edit Address",
      defaultShipping: "Default Shipping",
      setDefault: "Set as Default",
      removeTitle: "Remove Address",
      removeDescription: "Are you sure you want to remove \"{street}\" from your shipping collection?",
      removeConfirm: "Yes, Remove",
      form: {
        phone: "Phone Number",
        setDefaultLabel: "Set as default address",
        save: "Save Address",
        update: "Update Address",
        placeholders: {
          fullName: "John Doe",
          street: "123 Luxury Lane",
          phone: "9876543210",
        },
        validation: {
          fullName: "Full name is required",
          street: "Address is required",
          country: "Country is required",
          state: "State is required",
          city: "City is required",
          zipCode: "Pin code is required",
          phone: "Phone number is required",
        },
      },
    },
    settings: {
      deleteWarning: "This will permanently delete your account and order history.",
      personalInfo: "Personal Information",
      mobileNumber: "Mobile Number",
      mobilePlaceholder: "+91 99999 99999",
      dangerZone: "Danger Zone",
      deactivateAccount: "Deactivate Account",
      permanentlyDelete: "Permanently Delete Account",
      deleteDialogTitle: "Farewell, Member?",
      deleteDialogDescription: "Are you absolutely sure? This action is permanent and will delete your entire account",
      deleteConfirm: "Delete Account",
      messages: {
        updateSuccess: "Profile updated successfully",
        deleteError: "Failed to delete account",
      },
    },
    common: {
      discoverCollection: "Discover Collection",
    },
    review: {
      title: "Write a Review",
      subtitle: "Sharing your experience with the {name}.",
      rating: "Your Rating",
      thoughts: "Your Thoughts",
      placeholder: "What did you love about this piece?",
      submit: "Submit Review",
      submitting: "Submitting...",
      success: "Review submitted successfully",
      error: "Failed to submit review",
    },
  },
  damageReport: {
    button: "Report Damage",
    title: "Report Damage",
    subtitle: "Tell us what is wrong with {name}.",
    deadline: "Report by {date}",
    description: "What is damaged?",
    placeholder: "Describe the damage and where it is on the item",
    photos: "Photos",
    addPhoto: "Add",
    submit: "Submit Report",
    submitting: "Submitting...",
    success: "Report submitted. We will review it within 2-3 business days.",
    yourReport: "Damage report",
    dispatchNote: "Your replacement will be dispatched within 2-3 days of approval.",
    status: {
      OPEN: "Under Review",
      APPROVED: "Approved",
      REJECTED: "Rejected",
    },
  },
  nav: {
    account: {
      adminPanel: "Admin Panel",
      signOut: "Sign Out",
      signOutConfirm: "Are you sure you want to end your current session?",
      label: "Account",
      menuLabel: "Account menu",
      signIn: "Sign In",
    },
    wishlist: "Wishlist",
    bag: "Shopping bag",
    links: {
      home: "Home",
      newArrivals: "New Arrivals",
      collections: "Collections",
      cart: "Cart",
      bag: "Bag",
    },
    searchTeaser: "Search earrings, neck pieces...",
    viewAllCategories: "View All Categories",
    menu: "Menu",
  },
  cart: {
    item: {
      noImage: "No Image",
      each: "each",
      moveToWishlist: "Move to wishlist",
    },
    drawer: {
      title: "Your Bag ({count})",
      checkout: "Checkout",
    },
    page: {
      title: "Shopping Bag",
      emptyTitle: "Your bag is empty",
      emptyDescription: "Discover our latest collections and find the piece that speaks to your legacy.",
      browseCollection: "Browse Collection",
      continueShopping: "Continue Shopping",
      moveToWishlist: "Move all",
      suggestions: {
        title: "You may also like",
      },
    },
    summary: {
      signInToCheckout: "Sign In to Checkout",
      processing: {
        preparingTitle: "Preparing Payment",
        recordingTitle: "Securing Your Order",
        preparingDesc: "Opening our secure payment gateway. Please do not close this window.",
        recordingDesc: "Recording your order and preparing confirmation. Almost there.",
        whatsappTitle: "Opening WhatsApp",
        whatsappDesc: "Saving your order and taking you to WhatsApp. Please do not close this window.",
      },
      title: "Order Summary",
      qty: "Qty: {count}",
      unitPrice: "Price: ₹{amount}",
      total: "Total Amount",
      secureCheckout: "Secure checkout",
      addPromoCode: "Add a promo code",
      yourOrder: "Your order",
      editBag: "Edit bag",
      freeShippingTaxes: "Free shipping, taxes included",
      taxesIncluded: "Taxes included",
      payAmount: "Pay ₹{amount}",
      freeShippingAdd: "Add ₹{amount} more for free shipping",
      freeShippingUnlocked: "You've unlocked free shipping",
      codePlaceholder: "ENTER CODE",
      proceedToCheckout: "Proceed to Checkout",
      whatsappFallback: {
        title: "Payment Failed",
        description: "We couldn't process your payment. Would you like to continue your order over WhatsApp instead?",
        confirm: "Continue via WhatsApp"
      },
      messages: {
        invalidCode: "Please enter a valid promotional code.",
        invalidOrExpiredCode: "Invalid or expired promotional code.",
        orderError: "Something went wrong while finalizing your order.",
        paymentOrderError: "Failed to create payment order",
        paymentFailed: "Payment failed or was cancelled.",
        recordOrderError: "Failed to record your order. Please contact support.",
      }
    },
    checkout: {
      shipping: {
        useSavedAddress: "Use saved address",
        default: "DEFAULT",
        placeholders: {
          fullName: "Enter your full name",
          street: "House no., building, street, area",
          phone: "10-digit mobile number",
        }
      },
      success: {
        title: "Order Confirmed",
        description: "Your order has been received and is being processed.",
        orderReference: "Order Reference",
        emailNote: "A confirmation email with your order details has been sent to your registered email address.",
        trackOrder: "Track Order",
        continueExploring: "Continue Exploring",
        breadcrumb: "Success",
      },
      title: "Checkout",
    },
    stockLimit: "Only {count} {items} available in stock.",
    addError: "Failed to add to cart",
    updateError: "Failed to update quantity",
  },
  home: {
    hero: {
      established: "Est. 2013 · Handcrafted in India",
      signatureLine1: "Culture is our",
      signatureLine2: "Signature",
      title2: "Worn for Generations.",
      cta: "Explore Collection",
      ctaSecondary: "Our Story"
    },
    categories: {
      title: "Shop By Category",
      heading: "Explore Our Collections",
      shopAll: "Shop All",
    },
    featured: {
      title: "Iconic Items",
      subtitle: "Handcrafted Legacy",
    },
    newArrivals: {
      subtitle: "Just In",
      empty: "New items coming soon.",
    },
    trust: {
      delivery: {
        title: "Fast Delivery",
        desc: "Free shipping over ₹2,000 · 4–8 business days"
      },
      quality: {
        title: "Quality Assured",
        desc: "Handcrafted, authentic pieces"
      },
      secure: {
        title: "Secure Payments",
        desc: "Encrypted, protected checkout"
      },
      support: {
        title: "Here to Help",
        desc: "Dedicated customer care"
      }
    },
    celebSpotting: {
      title: "Celeb Spotting",
      subtitle: "Spotted in Culture Signature",
      viewOnInstagram: "View on Instagram"
    },
    faq: {
      title: "Common Inquiries",
      subtitle: "Your Questions Answered",
      breadcrumb: "FAQ",
      ctaTitle: "Still have questions?",
      ctaDescription: "Our team is happy to help with anything not covered here.",
      questions: [
        {
          question: "What is the quality of your jewellery?",
          answer: "We provide only the best quality. Every piece is handcrafted in India with great attention to detail and carefully inspected before it reaches you, so what you receive is as beautiful as it looks on our website."
        },
        {
          question: "What are the shipping charges?",
          answer: "Shipping is complimentary on orders of ₹2,000 or more. For orders below that, a flat shipping fee of ₹100 applies. You'll see the exact amount at checkout before you pay."
        },
        {
          question: "What is your return and exchange policy?",
          answer: "All sales are final, so we don't offer returns or refunds. If your order arrives damaged, defective or with an item missing, report it within 48 hours of delivery with photos or a video, and we'll exchange it for the same product at no extra cost. Custom-designed and personalized pieces aren't eligible for exchange."
        },
        {
          question: "How can I track my order?",
          answer: "We email you as soon as your order is confirmed, shipped and delivered. You can also check its latest status anytime under Account → Orders."
        },
        {
          question: "Is it safe to pay on your website?",
          answer: "Yes. Payments are handled by a secure payment gateway, and we never store or ask for your card details, UPI PIN, CVV or banking passwords."
        }
      ]
    }
  },
  shop: {
    showing: "Showing {count} items",
    showingOne: "Showing 1 item",
    noMatches: "No matches found in the current collection.",
    clearFilters: "Clear all filters",
    seenCount: "You've seen {shown} of {total} products",
    seenAll: "You've seen all {total} products",
    loadMore: "Load more",
    categoryEmpty: "No products found in this category yet.",
    exploreAll: "Explore All Collections",
    filter: {
      availability: "Availability",
      inStock: "In Stock Only",
      onSale: "On Sale",
      noCategories: "No categories found",
      priceRange: "Price Range",
      apply: "Apply Filters",
      clearAll: "Clear All Filters",
      filter: "Filter",
      selection: "Filter Selection",
    },
    sort: {
      label: "Sort By",
      newest: "Newest Arrivals",
      priceLow: "Price: Low to High",
      priceHigh: "Price: High to Low",
      popular: "Most Popular",
    },
    product: {
      off: "OFF",
      addToCart: "Add to Cart",
      unavailable: "Unavailable",
      viewCollection: "View Collection",
      details: {
        notFound: "Product not found.",
        relatedTitle: "Similar Ornaments",
        relatedSubtitle: "You May Also Like",
        shippingNote: "Free shipping in India on orders of ₹2,000 or more.",
        color: "Color",
        onlyLeft: "Only {count} left",
        soldOut: "Sold out",
        shareAria: "Share product",
        addToWishlist: "Add to wishlist",
        removeFromWishlist: "Remove from wishlist",
        notify: {
          success: "We'll notify you when this piece is back in stock.",
          notified: "You'll be notified",
          notifyMe: "Notify me when available",
          sending: "Saving…",
          emailPlaceholder: "Your email address",
          nowAvailable: "Good news - this piece is available again. Refresh the page to order it.",
          confirmation: "We'll email {email} as soon as it's back in stock.",
          error: "Could not save your request. Please try again.",
        },
        pincode: {
          check: "Check delivery",
          summary: "{pin}: by {date}",
          placeholder: "Enter 6-digit pincode",
          checkBtn: "Check",
          available: "Delivery available",
          estimatedBy: "estimated by",
          businessDays: "({count} business days)",
          invalid: "Enter a valid 6-digit Indian pincode",
        },
        share: {
          text: "Check out {name} on Culture Signature",
          linkCopied: "Link copied to clipboard",
          copyFailed: "Failed to copy link",
          title: "Share this piece",
          copyAria: "Copy link",
          copied: "Copied!",
          copyLink: "Copy Link",
        },
        reviews: {
          verifiedBuyer: "Verified Buyer",
          title: "Customer Reviews",
          basedOn: "Based on {count}",
          shareExperience: "Share your experience",
        },
        buyNow: "Buy Now",
      }
    },
    footer: {
      brand: {
        description: "Welcome to Culture Signature, where elegance and functionality intertwine seamlessly.",
        rights: "All Rights Reserved.",
      },
      sections: {
        explore: {
          title: "Explore",
        },
      }
    }
  },
  common: {
    backToTop: "Back to top",
    close: "Close",
    previous: "Previous",
    next: "Next",
    viewFullscreen: "View {alt} fullscreen",
    decreaseQuantity: "Decrease quantity",
    increaseQuantity: "Increase quantity",
    add: "Add",
    description: "Description",
    continue: "Continue",
    breadcrumb: "Breadcrumb",
    brandName: "Culture Signature",
    install: "Install",
    dismiss: "Dismiss",
    cropImage: "Crop image",
    removeImage: "Remove image",
    cancel: "Cancel",
    delete: "Delete",
    error: "Something went wrong",
    saveChanges: "Save Changes",
    edit: "Edit",
    status: "Status",
    active: "Active",
    archived: "Archived",
    products: "Products",
    categories: "Categories",
    fullName: "Full Name",
    streetAddress: "Address",
    emailAddress: "Email Address",
    total: "Total",
    shipping: "Shipping",
    view: "View",
    free: "Free",
    stock: "Stock",
    inStock: "In Stock",
    outOfStock: "Out of Stock",
    type: "Type",
    value: "Value",
    category: "Category",
    discount: "Discount",
    featured: "Featured",
    invalidEmail: "Please enter a valid email address.",
    orderId: "Order ID",
    location: {
      country: "Country",
      selectCountry: "Select country",
      state: "State",
      selectState: "Select state",
      enterState: "Enter state",
      city: "City",
      selectCity: "Select city",
      selectStateFirst: "Select a state first",
      zipCode: "Pin Code",
      enterZip: "Enter 6-digit pin code",
    },
    tryAgain: "Try Again",
    viewAll: "View All",
    id: "ID",
    customer: "Customer",
    anonymous: "Anonymous",
    subtotal: "Subtotal",
    items: "Items",
    date: "Date",
    amount: "Amount",
    product: "Product",
    remove: "Remove",
    all: "All",
    noRecords: "No records found.",
    saving: "Saving...",
    apply: "Apply",
    rowsPerPage: "Rows per page:",
    maxImages: "You can only upload up to {count} images.",
    imageSaved: "Image saved",
    imageUploadFailed: "Failed to upload image",
    drop: "Drop",
    upload: "Upload",
    noImage: "No image",
    back: "Back",
    user: "User",
    lowStock: "Low Stock",
    admin: "Admin",
    orderItems: "Order Items",
    pending: "Pending",
    review: "Review",
    reviews: "Reviews",
    collection: "Collection",
    myAccount: "My Account",
    adjustImage: "Adjust Image",
  },
  wishlist: {
    breadcrumb: "Your Wishlist",
    emptyTitle: "Your wishlist is empty",
    emptyDescription: "Browse our collection and save your favorites here.",
    explore: "Explore Collection",
    signInRequired: "Sign in to save items to your wishlist",
    addError: "Couldn't add to wishlist. Please try again.",
    updateError: "Couldn't update wishlist. Please try again.",
  },
  search: {
    label: "Search",
    placeholder: "Search products, categories...",
    typeToSearch: "Type to search products and categories",
    noResults: "No results for \"{query}\"",
    viewAllResults: "View all {count} results",
    heading: "Search Results",
    resultsFor: "Results for \"{query}\"",
    emptyTitle: "No results found",
    emptyDescription: "Try a different search term or browse our collections.",
  },
  collections: {
    empty: "Our curations are being prepared for your view.",
  },
  about: {
    breadcrumb: "About Us",
    visionary: {
      header: "The Visionary",
      name: "Jalpa Thakkar",
      quote: "Culture Signature was born from a desire to celebrate the unique essence of every woman while honoring the rich heritage of Indian artistry.",
      story: "Founded in 2013, Culture Signature is more than a brand; it's a movement. We specialize in handcrafted jewellery and bags that serve as a testament to meticulous Indian craftsmanship."
    },
    cards: {
      vision: {
        title: "Our Vision",
        description: "To globally delight our clients with uniquely crafted jewellery, anticipating and fulfilling their diverse needs and cultural preferences."
      },
      mission: {
        title: "Our Mission",
        description: "Empowering women, celebrating their uniqueness, and inspiring them to embrace their true selves while preserving Indian heritage."
      },
      legacy: {
        title: "Our Legacy",
        description: "Pursuing perfection in every handcrafted piece, ensuring that every Culture Signature creation is a masterpiece of its own."
      }
    },
    pillars: {
      subtitle: "Our Core Pillars",
      title: "The Values We Live By",
      list: [
        { title: "Creative Designs", desc: "Unique and enchanting jewellery that captures the imagination." },
        { title: "Unwavering Integrity", desc: "Upholding transparency and ethical practices in every transaction." },
        { title: "Master Perfection", desc: "Pursuing excellence in every handcrafted detail." },
        { title: "Eco Responsibility", desc: "Committed to sustainability and ethical sourcing of materials." },
        { title: "Respectful Bonds", desc: "Fostering positive connections with our team and clients." },
        { title: "Global Delight", desc: "Anticipating desires and fulfilling cultural preferences worldwide." }
      ]
    }
  },
  contact: {
    breadcrumb: "Contact Us",
    channels: {
      header: "Inquiry Channels",
      call: "Call Us",
      email: "Email Us",
      visit: "Visit Boutique",
      hours: "Boutique Hours",
      address: "Ground floor Sanskruti app,\nRam Chowk, Ghod Dod Road,\nSurat, Gujarat.",
      boutiqueHours: "Mon - Sat: 11:00 AM - 8:00 PM",
      sundayNote: "Sundays by appointment only"
    },
    social: {
      header: "Social Presence"
    },
    form: {
      title: "Send a Message",
      subtitle: "We typically respond within 24 business hours.",
      subject: "Subject",
      message: "Message",
      placeholders: {
        email: "john@example.com",
        subject: "Inquiry about jewellery",
        message: "How can we assist you today?"
      },
      submit: "Send Inquiry",
      sending: "Sending...",
      success: "Thank you - your inquiry has been received.",
      error: "Something went wrong. Please try again.",
      charCount: "{count} / {max}",
      errors: {
        name: "Please enter your name.",
        email: "Please enter your email.",
        message: "Please enter a message."
      }
    }
  },
  legal: {
    shipping: {
      title: "Shipping Policy",
      subtitle: "Delivering excellence to your doorstep with the utmost care and security.",
      sections: {
        processing: { title: "1. Delivery Times", content: "Please allow 4-8 business days for delivery. As our pieces are often finished to order, this includes processing and transit. Custom masterpieces may require extended timeframes, which will be communicated through email." },
        methods: { title: "2. Shipping Methods & Rates", table: { region: "Region", courier: "Courier", rate: "Rate", domestic: "India (Domestic)", domesticCourier: "Premium Express", domesticRate: "₹100 · Free on orders ₹2,000+", international: "International", internationalCourier: "DHL/FedEx Priority" } },
        signature: { title: "3. Signature Requirement", content: "To ensure the security of your high-value purchase, all Culture Signature shipments require an adult signature upon delivery. We do not ship to P.O. boxes." },
        customs: { title: "4. International Customs", content: "For international orders, the recipient is responsible for any local customs duties or import taxes. These are not included in the shipping rate and will be collected by the courier at the time of delivery." }
      }
    },
    refund: {
      breadcrumb: "Return & Refund Policy",
      title: "Return & Refund",
      subtitle: "Every piece is inspected before it leaves us - here's what happens if something isn't right.",
      sections: {
        commitment: { title: "1. Our Policy", content: "At Culture Signature, all sales are final. We do not offer returns, refunds, or exchanges for change of mind, sizing preferences, or general dissatisfaction. Each piece is quality-checked before dispatch. The only exception is outlined below." },
        eligibility: { title: "2. Eligibility for Exchange", intro: "An exchange is offered only if your order arrives damaged, defective, or with an item missing - due to an error on our part. To qualify:", items: ["You must report the issue within 48 hours of delivery, along with photos or a video of the item received.", "The item must be unused, unworn, and in its original packaging with all tags intact.", "The issue must be a manufacturing or dispatch error on our part, not damage occurring after delivery."] },
        nonReturnable: { title: "3. What We Offer", content: "If your claim is approved, we will exchange the item for the same product in the same design. We do not offer refunds, store credit, or exchanges for a different product. Custom-designed pieces and personalized engravings are not eligible for exchange under any circumstance." },
        process: { title: "4. Exchange Process", intro: "Once you report an issue with supporting evidence:", items: ["Our team will review the claim within 2-3 business days.", "If approved, we will arrange pickup of the item and dispatch its replacement at no extra cost.", "If the claim is not approved - for example, damage after delivery, normal wear, or a change of mind - the order will not be eligible for exchange."] },
      }
    },
    privacy: {
      title: "Privacy Policy",
      subtitle: "Your trust is our most precious masterpiece. Learn how we protect your information.",
      lastUpdated: "Last Updated: 14 September 2026",
      intro: [
        "Welcome to Culture Signature. We value your trust and are committed to protecting your personal information and providing you with a safe and secure shopping experience.",
        "This Privacy Policy explains how Culture Signature (“we”, “us”, “our”) collects, uses, stores, and protects your information when you visit or use our website, purchase our products, create an account, contact us, or otherwise interact with our services.",
        "By using our website, you acknowledge that you have read and understood this Privacy Policy."
      ],
      sections: PRIVACY_SECTIONS,
      contactLabels: {
        website: "Website:",
        email: "Email:",
        phone: "Phone:",
        address: "Address:",
      },
    },
    terms: {
      breadcrumb: "Terms of Service",
      title: "Terms & Conditions",
      subtitle: "Defining the standards of our relationship and your journey with Culture Signature.",
      sections: {
        agreement: { title: "1. Agreement to Terms", content: "By accessing or using the Culture Signature website, you agree to be bound by these Terms and Conditions. If you do not agree with any part of these terms, you must not use our boutique services." },
        intellectualProperty: { title: "2. Our Products & Intellectual Property", content: "All designs, masterpieces, images, and content displayed on this platform are the exclusive intellectual property of Culture Signature.", note: "Any unauthorized reproduction, modification, or distribution of our designs or content is strictly prohibited and protected by international copyright laws." },
        accounts: { title: "3. User Accounts", content: "Members of the \"Inner Circle\" are responsible for maintaining the confidentiality of their account credentials. You agree to notify us immediately of any unauthorized use of your account." },
        pricing: { title: "4. Pricing & Availability", content: "While we strive for absolute accuracy, pricing or availability errors may occur. We reserve the right to correct any errors and cancel orders if necessary.", note: "Prices are subject to change based on the fluctuating market value of precious metals and gemstones." },
        liability: { title: "5. Limitation of Liability", content: "Culture Signature shall not be liable for any indirect, incidental, or consequential damages arising from the use of our products or website. Our liability is limited to the purchase price of the item in question." },
      }
    }
  },
  errors: {
    network: "Can't reach the server. Check your internet connection and try again.",
    offline: "You're offline. Some things won't work until your connection is back.",
    sessionExpired: "Your session has expired. Please sign in again.",
    server: "Something went wrong on our side. Please try again in a moment.",
    generic: "That didn't work. Please try again.",
  },
  social: {
    instagram: "Instagram",
    whatsapp: "WhatsApp",
    facebook: "Facebook",
    pinterest: "Pinterest",
    linkedin: "LinkedIn",
  },
  pwa: {
    newIn: "New In",
    titles: {
      bag: "My Bag",
      product: "Product Detail",
      wishlist: "My Wishlist",
      contact: "Contact",
    },
    installTitle: "Add to Home Screen",
    installDescription: "Install Culture Signature for the best experience",
    iosInstructions: "Share > Add to Home Screen",
    firefoxInstructions: "Open the browser menu, then tap \"Install\"",
  },
  announcement: {
    message: "Free Shipping on all orders over ₹2,000  •  New Collection Available Now  •  ",
  },
  seo: {
    home: {
      title: "Culture Signature by Jalpa Thakkar | Celebrating Heritage & Rarity",
      description: "Culture Signature by Jalpa Thakkar - handcrafted antique jewellery and timeless elegance.",
    },
    openGraphDescription: "Culture Signature by Jalpa Thakkar - handcrafted antique jewellery, timeless elegance.",
    descriptions: {
      collections: "Browse the full Culture Signature collection - antique-inspired jewellery by Jalpa Thakkar. Filter by category, price and availability.",
      categories: "Explore Culture Signature jewellery by category - necklaces, earrings, bangles and more, each piece designed by Jalpa Thakkar.",
      newArrivals: "See the newest jewellery from Culture Signature by Jalpa Thakkar - fresh arrivals added to the collection.",
      aboutUs: "The story behind Culture Signature - Jalpa Thakkar's vision of celebrating heritage and rarity through antique-inspired jewellery.",
      contactUs: "Get in touch with Culture Signature for questions about orders, jewellery or custom requests. We're happy to help.",
      faq: "Answers to common questions about Culture Signature jewellery - orders, shipping, returns, care and payments.",
      privacy: "How Culture Signature collects, uses and protects your personal information when you shop with us.",
      refund: "Culture Signature's return and refund policy: eligibility, how to request a return and how refunds are processed.",
      shipping: "Shipping information for Culture Signature orders - delivery timelines, charges and order tracking.",
      terms: "The terms and conditions for shopping at Culture Signature by Jalpa Thakkar, including orders, pricing and use of the site.",
      search: "Search the Culture Signature catalogue for jewellery by name, category or description.",
      login: "Sign in to your Culture Signature account to view orders, manage your wishlist and check out faster.",
      signup: "Create a Culture Signature account to save your wishlist, track orders and check out faster.",
      category: "Shop {name} from Culture Signature by Jalpa Thakkar - antique-inspired jewellery, designed with heritage in mind.",
    },
    productNotFound: "Product Not Found",
    notFound: {
      title: "Page not found",
      heading: "Page not found",
      message: "The page you're looking for doesn't exist or has moved. Try one of our popular categories instead.",
      popular: "Popular categories",
      browseAll: "Browse all jewellery",
    },
    pages: {
      newArrivals: "New Arrivals",
      collections: "Collections",
      categories: "Categories",
      aboutUs: "About Us",
      contactUs: "Contact Us",
      faq: "FAQs",
      privacy: "Privacy Policy",
      refund: "Return & Refund Policy",
      shipping: "Shipping Policy",
      terms: "Terms & Conditions",
      search: "Search",
      wishlist: "My Wishlist",
      bag: "Shopping Bag",
      checkout: "Checkout",
      orderConfirmed: "Order Confirmed",
      login: "Sign In",
      signup: "Create Account",
      account: "My Account",
      orders: "My Orders",
      orderDetails: "Order Details",
      addresses: "My Addresses",
      settings: "Account Settings",
      admin: "Admin",
    },
  },
  api: {
    damageTooManyReports: "You have submitted several reports recently. Please try again in an hour.",
    damageOrderNotEligible: "This item can only be reported within {hours} hours of delivery.",
    damageAlreadyReported: "You have already reported this item. We will be in touch soon.",
    damagePhotosRequired: "Please take at least one photo of the damage.",
    damageTooManyPhotos: "You can add up to {max} photos.",
    damageInvalidPhoto: "One of the photos could not be read. Please take it again.",
    damagePhotoTooLarge: "A photo is too large. Please take it again.",
    damageDescriptionRequired: "Please describe the damage.",
    damageDescriptionTooLong: "Your description is too long. Please keep it under {max} characters.",
    damageUploadFailed: "We could not upload your photos. Please check your connection and try again.",
    damageFailed: "We could not submit your report. Please try again.",
    internalServerError: "Internal server error",
    productNotFound: "Product not found",
    unauthorized: "Unauthorized",
    missingRequiredFields: "Missing required fields",
    couponCodeAlreadyExists: "Coupon code already exists",
    productNameMustBe50Characters: "Product name must be 50 characters or fewer",
    descriptionMustBe255CharactersOr: "Description must be 255 characters or fewer",
    cannotDeleteProductAssociatedWithOrders: "Cannot delete product associated with orders. Consider reducing stock to zero instead.",
    deleted: "Deleted",
    idIsRequired: "ID is required",
    statusIsRequired: "Status is required",
    failedToFetchReviews: "Failed to fetch reviews",
    failedToLoadWaitlistStats: "Failed to load waitlist stats.",
    tooManyOrderAttemptsPleaseTry: "Too many order attempts. Please try again later.",
    missingOrderInformation: "Missing order information",
    paymentVerificationRequired: "Payment verification required",
    paymentCouldNotBeVerified: "Payment could not be verified",
    thisPaymentHasAlreadyBeenRecorded: "This payment has already been recorded",
    paymentAmountDoesNotMatchOrder: "Payment amount does not match order total",
    invalidPromotionalCode: "Invalid promotional code",
    thisPromotionalCodeHasExpired: "This promotional code has expired",
    tooManyRequestsPleaseTryAgain: "Too many requests. Please try again later.",
    nameEmailAndMessageAreRequired: "Name, email and message are required.",
    messageTooLong: "Your message is too long. Please keep it under {max} characters.",
    tooManyContactRequests: "You have sent several messages recently. Please wait a few minutes and try again.",
    failedToSubmitInquiry: "Failed to submit inquiry.",
    noFileUploaded: "No file uploaded",
    onlyJpegPngWebpGifOr: "Only JPEG, PNG, WebP, GIF, or AVIF images are allowed",
    fileExceedsThe8mbSizeLimit: "File exceeds the 8MB size limit",
    cloudinaryUploadFailed: "Cloudinary upload failed",
    invalidCloudinaryUrl: "Invalid Cloudinary url",
    couldNotResolvePublicId: "Could not resolve public id",
    cloudinaryDeleteFailed: "Cloudinary delete failed",
    customerDetailsAreRequired: "Customer details are required",
    invalidOrderAmount: "Invalid order amount",
    requiredFieldsAreMissing: "Required fields are missing",
    addressNotFound: "Address not found",
    productIsRequired: "Product is required",
    ratingMustBeBetween1And: "Rating must be between 1 and 5.",
    userNotFound: "User not found",
    youCanOnlyReviewProductsYou: "You can only review products you have purchased.",
    youHaveAlreadyReviewedThisProduct: "You have already reviewed this product.",
    failedToCreateReview: "Failed to create review",
    productIdRequired: "Product ID required",
    thisItemIsOutOfStock: "This item is out of stock.",
    failedToSubscribePleaseTryAgain: "Failed to subscribe. Please try again.",
    tooManySignupAttemptsPleaseTry: "Too many signup attempts. Please try again later.",
    nameEmailAndPasswordAreRequired: "Name, email and password are required",
    verificationCodeIsRequired: "Verification code is required",
    verificationCodeIsInvalidOrHas: "Verification code is invalid or has expired",
    tooManyAttemptsPleaseRequestA: "Too many attempts. Please request a new code.",
    anAccountWithThisEmailAlready: "An account with this email already exists",
    accountCreatedSuccessfully: "Account created successfully",
    accountDeletedSuccessfully: "Account deleted successfully",
    tooManyCodesRequestedPleaseTry: "Too many codes requested. Please try again later.",
    tooManyResetRequests: "Too many reset requests. Please try again later.",
    resetLinkInvalidOrExpired: "This reset link is invalid or has expired. Please request a new one.",
    passwordLength: "Password must be between {min} and {max} characters",
    passwordUpdated: "Your password has been updated. You can now sign in.",
    weCouldnTSendTheVerification: "We couldn't send the verification email right now. Please try again later.",
    failedToSendVerificationCode: "Failed to send verification code",
    noItemsProvided: "No items provided.",
    oneOrMoreItemsAreNo: "One or more items are no longer available.",
  },
};

/** A single FAQ entry, derived from the translations so the shape stays in sync. */
export type FaqItem = (typeof en)["home"]["faq"]["questions"][number];

export type PillarItem = (typeof en)["about"]["pillars"]["list"][number];
