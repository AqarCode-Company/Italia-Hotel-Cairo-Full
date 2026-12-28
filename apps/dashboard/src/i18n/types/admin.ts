export interface RoomsDict {
  rooms: {
    pageTitle: string;
    publicNotice: string;
    unconfirmedNotice: string;
    colName: string;
    colStatus: string;
    colBookable: string;
    colRatePlan: string;
    colSort: string;
    colAvailability: string;
    colImages: string;
    noRooms: string;
    statusVerified: string;
    statusUnconfirmed: string;
    availabilityAvailable: string;
    availabilityUnavailable: string;
    availabilityUnknown: string;
    bookableOn: string;
    bookableOff: string;
    bookableBlockedUnconfirmed: string;
    manageImages: string;
    imagesTitle: string;
    imagesHint: string;
    noRoomImages: string;
    storageRoomImages: string;
    noStorageRoomImages: string;
    uploadRoomImage: string;
    saveImages: string;
    close: string;
    saveBookable: string;
    saved: string;
    saveError: string;
  };
}

export interface RatesDict {
  rates: {
    pageTitle: string;
    publicNotice: string;
    colPlan: string;
    colGuests: string;
    colEgp: string;
    colUsd: string;
    colStatus: string;
    statusVerified: string;
    statusUnconfirmed: string;
    noRates: string;
    editPrice: string;
    confirmSave: string;
    confirmSaveBody: string;
    save: string;
    saved: string;
    saveError: string;
    validationPositive: string;
    validationDecimals: string;
  };
}

export interface WifiDict {
  wifi: {
    pageTitle: string;
    intro: string;
    loadError: string;
    ssid: string;
    ssidHint: string;
    ssidInvalid: string;
    password: string;
    passwordHint: string;
    passwordInvalid: string;
    show: string;
    hide: string;
    open: string;
    save: string;
    saved: string;
    saveError: string;
  };
}

export interface UsersDict {
  users: {
    pageTitle: string;
    notConfigured: string;
    notConfiguredHint: string;
    colEmail: string;
    colRole: string;
    colActive: string;
    colLastSignIn: string;
    colCreated: string;
    noUsers: string;
    loadError: string;
    inviteTitle: string;
    inviteEmail: string;
    inviteRole: string;
    inviteSubmit: string;
    inviting: string;
    inviteSuccess: string;
    inviteSmtpHint: string;
    inviteError: string;
    inviteErrorDuplicate: string;
    changeRole: string;
    activate: string;
    deactivate: string;
    confirmDeactivate: string;
    confirmDemote: string;
    confirmYes: string;
    confirmNo: string;
    actionSuccess: string;
    actionError: string;
    errorLastAdmin: string;
    errorSelf: string;
    errorEmail: string;
    roleReception: string;
    roleAdmin: string;
    activeYes: string;
    activeNo: string;
  };
}

export interface AuditDict {
  audit: {
    pageTitle: string;
    personalDataNotice: string;
    colTable: string;
    colAction: string;
    colActor: string;
    colRecord: string;
    colWhen: string;
    colBefore: string;
    colAfter: string;
    filterTable: string;
    filterAction: string;
    filterFrom: string;
    filterTo: string;
    clearFilters: string;
    noEntries: string;
    loadError: string;
    prev: string;
    next: string;
    page: string;
    actionInsert: string;
    actionUpdate: string;
    actionDelete: string;
  };
}

export interface ReportsDict {
  reports: {
    pageTitle: string;
    dateFrom: string;
    dateTo: string;
    applyRange: string;
    rangeError: string;
    rangeTooLarge: string;
    noData: string;
    sectionStatus: string;
    sectionSource: string;
    sectionDaily: string;
    sectionNights: string;
    sectionNationality: string;
    totalNights: string;
    totalInquiries: string;
    colDate: string;
    colCount: string;
    loadError: string;
  };
}

export interface RealtimeDict {
  realtime: {
    newInquiry: string;
  };
}

export interface MediaDict {
  media: {
    pageTitle: string;
    subtitle: string;
    bucketMissing: string;
    bucketMissingHint: string;
    folderLabel: string;
    uploadLabel: string;
    uploadHint: string;
    uploading: string;
    uploadSuccess: string;
    uploadError: string;
    invalidFile: string;
    emptyFolder: string;
    copyUrl: string;
    copiedUrl: string;
    openFile: string;
    deleteFile: string;
    confirmDelete: string;
    deleteSuccess: string;
    deleteError: string;
    refresh: string;
    folders: {
      hero: string;
      rooms: string;
      "common-areas": string;
      food: string;
      city: string;
      team: string;
      brand: string;
    };
  };
}
