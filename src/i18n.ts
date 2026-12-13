export type Lang = 'en' | 'fr' | 'ar'

export const STATUS_STEPS = [
  'received',
  'diagnosing',
  'waiting_parts',
  'repairing',
  'testing',
  'ready',
  'delivered',
] as const

export const TEXT: Record<
  Lang,
  {
    appTitle: string
    appTagline: string
    trackAnother: string
    refresh: string
    lastSynced: string
    autoLive: string
    lookupTitle: string
    lookupDesc: string
    trackingIdLabel: string
    trackBtn: string
    searching: string
    notFoundTitle: string
    notFoundDesc: string
    errorDesc: string
    statusLabels: Record<string, string>
    statusDescriptions: Record<string, string>
    cancelledNotice: string
    unrepairableNotice: string
    deviceDetails: string
    customer: string
    device: string
    color: string
    accessories: string
    conditionIntake: string
    technician: string
    estCompletion: string
    warranty: string
    warrantyDays: (d: number) => string
    reportedIssue: string
    diagnosisTitle: string
    repairNotesTitle: string
    paymentSummary: string
    totalCost: string
    paidAmount: string
    remainingBalance: string
    timelineTitle: string
    timelineEmpty: string
    photosTitle: string
    photosEmpty: string
    photoCount: (n: number) => string
    photoTypes: Record<string, string>
    callShop: string
    poweredBy: string
  }
> = {
  en: {
    appTitle: 'Repair Status Tracker',
    appTagline: 'Live repair updates, timeline & workshop photos',
    trackAnother: 'Track Another Device',
    refresh: 'Refresh',
    lastSynced: 'Shop synced',
    autoLive: 'Auto-updates every 20s',
    lookupTitle: 'Check Your Repair Status',
    lookupDesc: 'Scan the QR code on your receipt or enter the combined Tracking ID printed below it.',
    trackingIdLabel: 'Receipt Tracking ID (Store + Device)',
    trackBtn: 'View Live Progress',
    searching: 'Loading repair details...',
    notFoundTitle: 'Repair record not found',
    notFoundDesc: 'Please verify the Tracking ID printed on your receipt, or ask the shop to sync.',
    errorDesc: 'Unable to reach the tracking server right now. Please try again in a moment.',
    statusLabels: {
      received: 'Received',
      diagnosing: 'Diagnosing',
      waiting_parts: 'Waiting for Parts',
      repairing: 'In Repair',
      testing: 'Quality Testing',
      ready: 'Ready for Pickup',
      delivered: 'Delivered',
      cancelled: 'Cancelled',
      unrepairable: 'Unrepairable',
    },
    statusDescriptions: {
      received: 'Your device has been checked in and logged into our workshop queue.',
      diagnosing: 'Our technician is inspecting your device to pinpoint the exact fault.',
      waiting_parts: 'Repair is paused while waiting for replacement parts to arrive.',
      repairing: 'Your device is currently on the bench being repaired.',
      testing: 'Repair work is done; we are running final quality & functional checks.',
      ready: 'Great news! Your device is repaired and ready for pickup at the shop.',
      delivered: 'This device has been handed back to the customer.',
      cancelled: 'This repair order has been cancelled.',
      unrepairable: 'After inspection, this device could not be economically repaired.',
    },
    cancelledNotice: 'This repair ticket was cancelled. Contact the shop for details.',
    unrepairableNotice: 'Inspection concluded this device is unrepairable. Please contact the shop.',
    deviceDetails: 'Device & Intake Details',
    customer: 'Customer',
    device: 'Device',
    color: 'Color',
    accessories: 'Accessories Received',
    conditionIntake: 'Condition at Intake',
    technician: 'Technician',
    estCompletion: 'Est. Completion',
    warranty: 'Warranty Coverage',
    warrantyDays: (d) => `${d} Days`,
    reportedIssue: 'Reported Issue',
    diagnosisTitle: 'Technician Diagnosis',
    repairNotesTitle: 'Repair Notes',
    paymentSummary: 'Billing Summary',
    totalCost: 'Total / Estimated',
    paidAmount: 'Paid / Deposit',
    remainingBalance: 'Remaining Balance',
    timelineTitle: 'Activity & Status Timeline',
    timelineEmpty: 'Detailed technician activity entries will appear here as your repair progresses.',
    photosTitle: 'Inspection & Repair Photos',
    photosEmpty: 'No photos have been attached to this repair yet.',
    photoCount: (n) => `${n} photo${n === 1 ? '' : 's'}`,
    photoTypes: {
      intake: 'Intake Inspection',
      diagnosis: 'Diagnosis',
      repair: 'During Repair',
      after: 'After Repair',
    },
    callShop: 'Call Shop',
    poweredBy: 'Live Workshop Transparency Portal',
  },
  fr: {
    appTitle: 'Suivi des Réparations',
    appTagline: 'Suivi transparent en temps réel, historique & photos atelier',
    trackAnother: 'Suivre un autre appareil',
    refresh: 'Actualiser',
    lastSynced: 'Sync atelier',
    autoLive: 'Actualisation auto 20s',
    lookupTitle: 'Suivre votre réparation',
    lookupDesc: 'Scannez le QR code sur votre reçu ou saisissez l’identifiant unique imprimé dessous.',
    trackingIdLabel: 'ID de suivi du reçu (Boutique + Appareil)',
    trackBtn: 'Voir l’avancement',
    searching: 'Chargement du dossier...',
    notFoundTitle: 'Dossier introuvable',
    notFoundDesc: 'Vérifiez l’identifiant de suivi figurant sur votre reçu.',
    errorDesc: 'Impossible de joindre le serveur de suivi pour le moment. Réessayez dans un instant.',
    statusLabels: {
      received: 'Reçu',
      diagnosing: 'En diagnostic',
      waiting_parts: 'Attente de pièce',
      repairing: 'En réparation',
      testing: 'Tests qualité',
      ready: 'Prêt au retrait',
      delivered: 'Livré',
      cancelled: 'Annulé',
      unrepairable: 'Irréparable',
    },
    statusDescriptions: {
      received: 'Votre appareil a été réceptionné et enregistré dans la file d’atelier.',
      diagnosing: 'Notre technicien examine votre appareil pour identifier précisément la panne.',
      waiting_parts: 'Intervention en pause en attente de réception des pièces détachées.',
      repairing: 'Votre appareil est actuellement en cours de réparation sur l’établi.',
      testing: 'La réparation est terminée ; des tests de contrôle qualité sont en cours.',
      ready: 'Bonne nouvelle ! Votre appareil est réparé et prêt à être récupéré.',
      delivered: 'L’appareil a été remis au client.',
      cancelled: 'Ce dossier de réparation a été annulé.',
      unrepairable: 'Après inspection, cet appareil ne peut malheureusement pas être réparé.',
    },
    cancelledNotice: 'Ce ticket a été annulé. Contactez l’atelier pour plus d’informations.',
    unrepairableNotice: 'Le diagnostic conclut que l’appareil est irréparable. Veuillez contacter l’atelier.',
    deviceDetails: 'Appareil & Réception',
    customer: 'Client',
    device: 'Appareil',
    color: 'Couleur',
    accessories: 'Accessoires reçus',
    conditionIntake: 'État à la réception',
    technician: 'Technicien',
    estCompletion: 'Fin estimée',
    warranty: 'Garantie',
    warrantyDays: (d) => `${d} Jours`,
    reportedIssue: 'Panne signalée',
    diagnosisTitle: 'Diagnostic technicien',
    repairNotesTitle: 'Notes de réparation',
    paymentSummary: 'Résumé tarifaire',
    totalCost: 'Total / Estimé',
    paidAmount: 'Payé / Acompte',
    remainingBalance: 'Reste à payer',
    timelineTitle: 'Historique d’activité & statuts',
    timelineEmpty: 'Les étapes détaillées apparaîtront ici au fil de la réparation.',
    photosTitle: 'Photos d’inspection & réparation',
    photosEmpty: 'Aucune photo n’a encore été ajoutée à ce dossier.',
    photoCount: (n) => `${n} photo${n > 1 ? 's' : ''}`,
    photoTypes: {
      intake: 'Réception',
      diagnosis: 'Diagnostic',
      repair: 'En réparation',
      after: 'Après réparation',
    },
    callShop: 'Appeler',
    poweredBy: 'Portail de Suivi Atelier en Direct',
  },
  ar: {
    appTitle: 'متابعة حالة الإصلاح',
    appTagline: 'متابعة شفافة لحالة الإصلاح وسجل النشاط وصور الفحص',
    trackAnother: 'تتبع جهازاً آخر',
    refresh: 'تحديث',
    lastSynced: 'آخر مزامنة',
    autoLive: 'تحديث تلقائي كل 20 ثانية',
    lookupTitle: 'تتبع حالة جهازك',
    lookupDesc: 'امسح رمز QR الموجود على الوصل أو أدخل المعرّف الوحيد المطبوع أسفله.',
    trackingIdLabel: 'معرّف التتبع (المحل + الجهاز)',
    trackBtn: 'عرض التقدم المباشر',
    searching: 'جاري تحميل تفاصيل الإصلاح...',
    notFoundTitle: 'لم يتم العثور على السجل',
    notFoundDesc: 'يرجى التأكد من معرّف التتبع المطبوع على الوصل.',
    errorDesc: 'تعذر الاتصال بخادم التتبع حالياً. يرجى المحاولة بعد لحظات.',
    statusLabels: {
      received: 'تم الاستلام',
      diagnosing: 'قيد التشخيص',
      waiting_parts: 'بانتظار قطع الغيار',
      repairing: 'قيد الإصلاح',
      testing: 'قيد الفحص',
      ready: 'جاهز للاستلام',
      delivered: 'تم التسليم',
      cancelled: 'ملغى',
      unrepairable: 'غير قابل للإصلاح',
    },
    statusDescriptions: {
      received: 'تم تسجيل جهازك بنجاح في قائمة الانتظار بالورشة.',
      diagnosing: 'يقوم الفني حالياً بفحص الجهاز لتحديد سبب العطل بدقة.',
      waiting_parts: 'تم إيقاف العمل مؤقتاً لحين توفر قطع الغيار المطلوبة.',
      repairing: 'جهازك الآن على طاولة الصيانة ويتم إصلاحه.',
      testing: 'تم إنهاء الإصلاح وتجرى الآن اختبارات الجودة النهائية.',
      ready: 'خبر سار! جهازك جاهز الآن ويمكنك استلامه من الورشة.',
      delivered: 'تم تسليم الجهاز للعميل بنجاح.',
      cancelled: 'تم إلغاء تذكرة الإصلاح هذه.',
      unrepairable: 'تبين بعد الفحص أن الجهاز غير قابل للإصلاح.',
    },
    cancelledNotice: 'تم إلغاء هذه التذكرة. يرجى التواصل مع الورشة للتفاصيل.',
    unrepairableNotice: 'أظهر الفحص عدم إمكانية إصلاح الجهاز. يرجى مراجعة الورشة.',
    deviceDetails: 'تفاصيل الجهاز والاستلام',
    customer: 'العميل',
    device: 'الجهاز',
    color: 'اللون',
    accessories: 'الملحقات المستلمة',
    conditionIntake: 'الحالة عند الاستلام',
    technician: 'الفني المسؤول',
    estCompletion: 'الموعد التقديري',
    warranty: 'الضمان',
    warrantyDays: (d) => `${d} يوماً`,
    reportedIssue: 'العطل المُبلغ عنه',
    diagnosisTitle: 'تشخيص الفني',
    repairNotesTitle: 'ملاحظات الإصلاح',
    paymentSummary: 'ملخص الدفع',
    totalCost: 'المبلغ الإجمالي / التقديري',
    paidAmount: 'المدفوع / العربون',
    remainingBalance: 'المبلغ المتبقي',
    timelineTitle: 'سجل النشاط والحالات',
    timelineEmpty: 'ستظهر تحديثات الفني التفصيلية هنا مع تقدم عملية الإصلاح.',
    photosTitle: 'صور الفحص والإصلاح',
    photosEmpty: 'لم يتم إرفاق صور بهذه التذكرة بعد.',
    photoCount: (n) => `${n} صورة`,
    photoTypes: {
      intake: 'صورة الاستلام',
      diagnosis: 'التشخيص',
      repair: 'أثناء الإصلاح',
      after: 'بعد الإصلاح',
    },
    callShop: 'اتصل بالورشة',
    poweredBy: 'بوابة متابعة الصيانة المباشرة',
  },
}

export function detectInitialLang(): Lang {
  const saved = typeof window !== 'undefined' ? window.localStorage.getItem('easyrepair_web_lang') : null
  if (saved === 'en' || saved === 'fr' || saved === 'ar') return saved
  const nav = typeof navigator !== 'undefined' ? navigator.language.toLowerCase() : 'en'
  if (nav.startsWith('ar')) return 'ar'
  if (nav.startsWith('fr')) return 'fr'
  return 'en'
}
