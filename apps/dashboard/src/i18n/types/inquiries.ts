export interface StatusDict {
  status: {
    new: string;
    contacted: string;
    confirmed: string;
    cancelled: string;
    no_show: string;
  };
  source: {
    web_form: string;
    whatsapp: string;
    phone: string;
    walk_in: string;
    manual: string;
  };
}

export interface InquiryListDict {
  inquiries: {
    pageTitle: string;
    newInquiry: string;
    noResults: string;
    noResultsHint: string;
    showAll: string;
    page: string;
    prev: string;
    next: string;
    total: string;
    loadError: string;
    retry: string;
    filterStatus: string;
    filterSource: string;
    filterDateFrom: string;
    filterDateTo: string;
    filterSearch: string;
    filterSearchPlaceholder: string;
    clearFilters: string;
    defaultFilter: string;
    colRef: string;
    colGuest: string;
    colDates: string;
    colGuests: string;
    colRoom: string;
    colSource: string;
    colStatus: string;
    colCreated: string;
    nights: string;
  };
}

export interface InquiryDetailDict {
  inquiry: {
    notFound: string;
    backToList: string;
    sectionDetails: string;
    sectionContact: string;
    sectionDates: string;
    sectionInternal: string;
    sectionNotes: string;
    sectionHistory: string;
    fieldRef: string;
    fieldStatus: string;
    fieldSource: string;
    fieldGuests: string;
    fieldRoom: string;
    fieldRoomLabel: string;
    fieldCheckIn: string;
    fieldCheckOut: string;
    fieldNights: string;
    fieldLanguage: string;
    fieldNationality: string;
    fieldArrivalTime: string;
    fieldNotes: string;
    fieldConsent: string;
    fieldConsentVersion: string;
    fieldCreated: string;
    fieldUpdated: string;
    fieldQuotedAmount: string;
    fieldQuotedCurrency: string;
    quotedHint: string;
    changeStatus: string;
    confirmCancel: string;
    confirmNoShow: string;
    confirmYes: string;
    confirmNo: string;
    statusUpdated: string;
    statusError: string;
    addNote: string;
    notePlaceholder: string;
    noteSubmit: string;
    noteAdded: string;
    noteError: string;
    noteEmpty: string;
    noteTooLong: string;
    historyChanged: string;
    historyCreated: string;
    historyBy: string;
    noHistory: string;
    noNotes: string;
    whatsappReply: string;
    whatsappNoPrefix: string;
    quoteSave: string;
    quoteSaved: string;
    quoteError: string;
    langAr: string;
    langEn: string;
    nationalityEgyptian: string;
    nationalityForeign: string;
  };
}

export interface NewInquiryDict {
  newInquiry: {
    pageTitle: string;
    submit: string;
    submitting: string;
    success: string;
    fieldGuestName: string;
    fieldPhone: string;
    fieldEmail: string;
    fieldContactHint: string;
    fieldSource: string;
    fieldCheckIn: string;
    fieldCheckOut: string;
    fieldGuests: string;
    fieldRoom: string;
    fieldNoRoom: string;
    fieldNoRoomAvailable: string;
    fieldLanguage: string;
    fieldNationality: string;
    fieldNationalityAny: string;
    fieldArrivalTime: string;
    fieldNotes: string;
    errorName: string;
    errorContact: string;
    errorPhone: string;
    errorEmail: string;
    errorDateOrder: string;
    errorDatePast: string;
    errorGuests: string;
    errorArrival: string;
    errorNotes: string;
    errorSubmit: string;
  };
}
