// شاشات الإدارة. لو اسم حقل أو رابط مختلف عندك في Swagger، عدّله هنا بس.
// columns: [اسم الحقل في الرد, العنوان]   fields: خانات الفورم
const num = { type: 'number' };
const ADMIN = ['Admin'];
const STAFF = ['Admin', 'Receptionist'];

export const SCREENS = {
  customers: {
    title: 'العملاء', path: '/customers', idKey: 'customerId', roles: STAFF,
    columns: [['firstName', 'الاسم الأول'], ['lastName', 'الاسم الأخير'], ['phone', 'التليفون'], ['email', 'الإيميل'], ['isActive', 'نشط']],
    fields: [
      { key: 'firstName', label: 'الاسم الأول', required: true },
      { key: 'lastName', label: 'الاسم الأخير', required: true },
      { key: 'phone', label: 'التليفون', required: true },
      { key: 'email', label: 'الإيميل' },
      { key: 'address', label: 'العنوان' },
      { key: 'nationalId', label: 'الرقم القومي' },
    ],
  },
  vehicles: {
    title: 'السيارات', path: '/vehicles', idKey: 'vehicleId', roles: STAFF,
    columns: [['plateNumber', 'اللوحة'], ['make', 'الماركة'], ['model', 'الموديل'], ['year', 'السنة'], ['color', 'اللون'], ['customerName', 'العميل']],
    fields: [
      { key: 'customerId', label: 'العميل', type: 'picker', required: true,
        picker: { path: '/customers', idKey: 'customerId', placeholder: 'العميل',
          text: (c) => `${c.firstName ?? ''} ${c.lastName ?? ''} · ${c.phone ?? ''}` } },
      { key: 'plateNumber', label: 'رقم اللوحة', required: true },
      { key: 'make', label: 'الماركة', required: true },
      { key: 'model', label: 'الموديل', required: true },
      { key: 'year', label: 'سنة الصنع', required: true, ...num },
      { key: 'color', label: 'اللون' },
    ],
  },
  'spare-parts': {
    title: 'قطع الغيار', path: '/spare-parts', idKey: 'sparePartId', roles: STAFF,
    columns: [['partCode', 'الكود'], ['partName', 'الاسم'], ['quantityInStock', 'المخزون'], ['purchasePrice', 'سعر الشراء'], ['sellingPrice', 'سعر البيع'], ['defaultWarrantyMonths', 'الضمان (شهر)']],
    fields: [
      { key: 'partCode', label: 'الكود', required: true },
      { key: 'partName', label: 'الاسم', required: true },
      { key: 'quantityInStock', label: 'الكمية في المخزون', required: true, ...num },
      { key: 'purchasePrice', label: 'سعر الشراء', required: true, ...num },
      { key: 'sellingPrice', label: 'سعر البيع', required: true, ...num },
      { key: 'defaultWarrantyMonths', label: 'الضمان الافتراضي (شهر)', ...num },
    ],
  },
  specializations: {
    title: 'التخصصات', path: '/specializations', idKey: 'specializationId', roles: ADMIN,
    columns: [['specializationId', '#'], ['specializationName', 'التخصص']],
    fields: [{ key: 'specializationName', label: 'اسم التخصص', required: true }],
  },
  users: {
    title: 'المستخدمين', path: '/users', idKey: 'userId', roles: ADMIN,
    columns: [['username', 'اسم المستخدم'], ['firstName', 'الاسم'], ['lastName', 'الاسم الأخير'], ['phone', 'التليفون'], ['role', 'الدور'], ['isActive', 'نشط']],
    fields: [
      { key: 'firstName', label: 'الاسم الأول', required: true },
      { key: 'lastName', label: 'الاسم الأخير', required: true },
      { key: 'phone', label: 'التليفون', required: true },
      { key: 'username', label: 'اسم المستخدم', required: true, createOnly: true },
      { key: 'password', label: 'كلمة المرور', type: 'password', required: true, createOnly: true },
      { key: 'role', label: 'الدور', type: 'select', required: true, createOnly: true,
        options: [['Admin', 'أدمن'], ['Receptionist', 'استقبال'], ['Technician', 'فني']] },
    ],
  },
};
