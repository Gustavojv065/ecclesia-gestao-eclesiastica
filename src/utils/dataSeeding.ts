import { 
  Church, 
  User, 
  Member, 
  Visitor, 
  EbdClass, 
  EbdEnrollment, 
  EbdAttendance, 
  EbdLessonRequest, 
  FinancialAccount, 
  FinancialRecord, 
  InventoryItem, 
  ChurchEvent, 
  AuditLog, 
  UserPermissions,
  PatrimonioItem
} from '../types';

export const INITIAL_CHURCHES: Church[] = [
  {
    id: 'ch-matriz',
    name: 'Igreja Evangélica Matriz Central',
    type: 'matriz',
    address: 'Av. Principal, 1000 - Centro, Rio de Janeiro - RJ',
    phone: '(21) 3456-7890',
    pastorName: 'Pr. Antônio Silva de Oliveira',
    email: 'contato@matrizcentral.org.br',
    cnpj: '12.345.678/0001-99'
  },
  {
    id: 'ch-betel',
    name: 'Congregação Betel',
    type: 'congregacao',
    address: 'Rua das Oliveiras, 250 - Bairro das Flores, Niterói - RJ',
    phone: '(21) 98765-4321',
    pastorName: 'Ev. Marcos Santos',
    email: 'betel@matrizcentral.org.br',
    cnpj: '12.345.678/0002-88'
  },
  {
    id: 'ch-filadelfia',
    name: 'Congregação Filadélfia',
    type: 'congregacao',
    address: 'Av. das Nações, S/N - Industrial, São Gonçalo - RJ',
    phone: '(21) 2233-4455',
    pastorName: 'Presb. Ricardo Mendes',
    email: 'filadelfia@matrizcentral.org.br',
    cnpj: '12.345.678/0003-77'
  }
];

const fullPermissions: UserPermissions = {
  view: true,
  create: true,
  edit: true,
  delete: true,
  print: true,
  export: true,
};

const readOnlyPermissions: UserPermissions = {
  view: true,
  create: false,
  edit: false,
  delete: false,
  print: true,
  export: false,
};

const staffPermissions: UserPermissions = {
  view: true,
  create: true,
  edit: true,
  delete: false,
  print: true,
  export: true,
};

export const INITIAL_USERS: User[] = [
  {
    id: 'usr-admin',
    name: 'Pr. Antônio Silva (Administrador)',
    email: 'gustavojv064@gmail.com', // Active user email as admin
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150',
    role: 'admin',
    mainChurchId: 'ch-matriz',
    authorizedChurchIds: ['ch-matriz', 'ch-betel', 'ch-filadelfia'],
    status: 'active',
    permissions: {
      dashboard: { ...fullPermissions },
      membros: { ...fullPermissions },
      ebd: { ...fullPermissions },
      financeiro: { ...fullPermissions },
      patrimonio: { ...fullPermissions },
      eclesiastico: { ...fullPermissions },
      agenda: { ...fullPermissions },
      configuracoes: { ...fullPermissions },
    }
  },
  {
    id: 'usr-tesoureiro',
    name: 'Carlos Drummond (Tesoureiro)',
    email: 'carlos.financeiro@churchsaas.com',
    avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150',
    role: 'manager',
    mainChurchId: 'ch-matriz',
    authorizedChurchIds: ['ch-matriz', 'ch-betel'],
    status: 'active',
    permissions: {
      dashboard: { ...fullPermissions },
      membros: { ...readOnlyPermissions },
      ebd: { ...readOnlyPermissions },
      financeiro: { ...fullPermissions },
      patrimonio: { ...fullPermissions },
      eclesiastico: { ...readOnlyPermissions },
      agenda: { ...staffPermissions },
      configuracoes: { ...readOnlyPermissions },
    }
  },
  {
    id: 'usr-secretaria',
    name: 'Mariana Costa (Secretária)',
    email: 'mariana.secretaria@churchsaas.com',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
    role: 'secretary',
    mainChurchId: 'ch-betel',
    authorizedChurchIds: ['ch-betel', 'ch-filadelfia'],
    status: 'active',
    permissions: {
      dashboard: { ...fullPermissions, delete: false },
      membros: { ...fullPermissions },
      ebd: { ...fullPermissions },
      financeiro: { ...readOnlyPermissions },
      patrimonio: { ...readOnlyPermissions },
      eclesiastico: { ...fullPermissions },
      agenda: { ...fullPermissions },
      configuracoes: { ...readOnlyPermissions },
    }
  }
];

export const INITIAL_MEMBERS: Member[] = [
  {
    id: 'm-1',
    name: 'Antônio Silva de Oliveira',
    churchId: 'ch-matriz',
    status: 'ativo',
    birthDate: '1970-05-15',
    baptismDate: '1988-12-10',
    consecrationDate: '2005-04-20',
    role: 'pastor',
    document: '123.456.789-00',
    email: 'antonio.silva@matrizcentral.org.br',
    phone: '(21) 99999-1111',
    address: 'Rua das Acácias, 45 - Centro, Niterói - RJ',
    maritalStatus: 'casado',
    gender: 'masculino',
    ministerialHistory: [
      'Ordenado ao Diaconato em 1992',
      'Consagrado ao Presbitério em 1998',
      'Ordenado ao Ministério Pastoral em 2005',
      'Assumiu a Presidência da Matriz Central em 2010'
    ],
    notes: 'Pastor Presidente da Igreja Matriz. Dedicação exclusiva.',
    discipuladoCompleted: true,
    fatherName: 'José de Oliveira',
    motherName: 'Maria Silva de Oliveira'
  },
  {
    id: 'm-2',
    name: 'Marcos Santos Ramos',
    churchId: 'ch-betel',
    status: 'ativo',
    birthDate: '1982-08-22',
    baptismDate: '1999-10-15',
    consecrationDate: '2012-07-30',
    role: 'pastor',
    document: '987.654.321-11',
    email: 'marcos.ramos@betel.org.br',
    phone: '(21) 98888-2222',
    address: 'Av. Sete de Setembro, 820 - Icaraí, Niterói - RJ',
    maritalStatus: 'casado',
    gender: 'masculino',
    ministerialHistory: [
      'Líder de Mocidade (2002-2006)',
      'Consagrado a Diácono em 2008',
      'Consagrado a Evangelista em 2012',
      'Designado Dirigente da Congregação Betel em 2015'
    ],
    notes: 'Evangelista dirigente responsável pela Congregação Betel.',
    discipuladoCompleted: true,
    fatherName: 'Wilson Ramos',
    motherName: 'Ana Santos Ramos'
  },
  {
    id: 'm-3',
    name: 'Clarice Lispector de Souza',
    churchId: 'ch-matriz',
    status: 'ativo',
    birthDate: '1991-12-10',
    baptismDate: '2008-04-05',
    consecrationDate: '2020-03-10',
    role: 'membro',
    document: '456.123.789-22',
    email: 'clarice.lispector@gmail.com',
    phone: '(21) 97777-3333',
    address: 'Rua do Ouvidor, 150 - Apt 801, Centro, Rio de Janeiro - RJ',
    maritalStatus: 'solteiro',
    gender: 'feminino',
    ministerialHistory: [
      'Batizada em águas em 2008',
      'Professora de EBD Crianças desde 2012',
      'Líder do Ministério de Ensino Infantil em 2020'
    ],
    notes: 'Pedagoga, atua diretamente no departamento infantil e EBD.',
    discipuladoCompleted: true,
    fatherName: 'Américo de Souza',
    motherName: 'Lúcia Lispector de Souza'
  },
  {
    id: 'm-4',
    name: 'Jefferson Souza Cabral',
    churchId: 'ch-matriz',
    status: 'ativo',
    birthDate: '1988-03-28',
    baptismDate: '2005-09-18',
    consecrationDate: '2016-11-20',
    role: 'diácono',
    document: '523.647.821-44',
    email: 'jeff.cabral@yahoo.com.br',
    phone: '(21) 96666-4444',
    address: 'Rua Visconde de Uruguai, 305 - Centro, Niterói - RJ',
    maritalStatus: 'casado',
    gender: 'masculino',
    ministerialHistory: [
      'Auxiliar de Integração em 2010',
      'Consagrado ao Diaconato em 2016',
      'Líder da Equipe de Recepção e Apoio Logístico'
    ],
    notes: 'Grande dedicação em serviços práticos e apoio nos cultos.',
    discipuladoCompleted: true,
    fatherName: 'Manoel Cabral',
    motherName: 'Sônia Souza Cabral'
  },
  {
    id: 'm-5',
    name: 'Débora Regina Alencar',
    churchId: 'ch-betel',
    status: 'ativo',
    birthDate: '1995-10-04',
    baptismDate: '2011-06-25',
    consecrationDate: undefined,
    role: 'membro',
    document: '321.654.987-55',
    email: 'debora.alencar@hotmail.com',
    phone: '(21) 95555-5555',
    address: 'Rua Francisco Portela, 1540 - Patronato, São Gonçalo - RJ',
    maritalStatus: 'solteiro',
    gender: 'feminino',
    ministerialHistory: [
      'Líder de Louvor Jovem em Betel desde 2018',
      'Regente do Coral de Mulheres'
    ],
    notes: 'Excelente cantora e instrumentista (teclado).',
    discipuladoCompleted: true,
    fatherName: 'Gilberto Alencar',
    motherName: 'Ruth Regina Alencar'
  },
  {
    id: 'm-6',
    name: 'Lucas de Andrade Fonseca',
    churchId: 'ch-filadelfia',
    status: 'ativo',
    birthDate: '1999-01-30',
    baptismDate: '2015-08-11',
    consecrationDate: '2023-05-18',
    role: 'cooperador',
    document: '111.222.333-44',
    email: 'lucas.fonseca@outlook.com',
    phone: '(21) 94444-6666',
    address: 'Rua Coronel Moreira César, 202 - Icaraí, Niterói - RJ',
    maritalStatus: 'solteiro',
    gender: 'masculino',
    ministerialHistory: [
      'Líder do Departamento de Mídia (2020)',
      'Consagrado a Auxiliar/Cooperador em 2023'
    ],
    notes: 'Responsável pelas transmissões ao vivo da congregação Filadélfia.',
    discipuladoCompleted: true,
    fatherName: 'Marcos Fonseca',
    motherName: 'Lúcia de Andrade'
  },
  {
    id: 'm-7',
    name: 'Valéria Cristina dos Santos',
    churchId: 'ch-filadelfia',
    status: 'ativo',
    birthDate: '1975-06-18',
    baptismDate: '1994-03-20',
    consecrationDate: undefined,
    role: 'membro',
    document: '777.888.999-00',
    email: 'valeria.cristina@ig.com.br',
    phone: '(21) 93333-7777',
    address: 'Rua Feliciano Sodré, 120 - Centro, São Gonçalo - RJ',
    maritalStatus: 'casado',
    gender: 'feminino',
    ministerialHistory: [
      'Secretária da EBD Filadélfia (2018)',
      'Professora da Classe de Novos Convertidos'
    ],
    notes: 'Lidera o círculo de oração local.',
    discipuladoCompleted: true,
    fatherName: 'Arthur dos Santos',
    motherName: 'Zulmira dos Santos'
  },
  {
    id: 'm-8',
    name: 'Ricardo Mendes Vasconcelos',
    churchId: 'ch-filadelfia',
    status: 'ativo',
    birthDate: '1979-11-12',
    baptismDate: '1996-05-10',
    consecrationDate: '2010-09-25',
    role: 'presbítero',
    document: '333.444.555-66',
    email: 'mendes.ricardo@filadelfia.org.br',
    phone: '(21) 92222-8888',
    address: 'Av. Santa Rosa, 142 - Santa Rosa, Niterói - RJ',
    maritalStatus: 'casado',
    gender: 'masculino',
    ministerialHistory: [
      'Batizado em 1996',
      'Consagrado a Diácono em 2004',
      'Consagrado a Presbítero em 2010',
      'Enviado como Dirigente da Congregação Filadélfia em 2018'
    ],
    notes: 'Presbítero dirigente com vasta experiência em implantação de igrejas.',
    discipuladoCompleted: true,
    fatherName: 'Sérgio Vasconcelos',
    motherName: 'Marta Mendes Vasconcelos'
  },
  {
    id: 'm-9',
    name: 'Samuel Lucas Dias',
    churchId: 'ch-matriz',
    status: 'afastado',
    birthDate: '2001-07-21',
    baptismDate: '2018-12-09',
    consecrationDate: undefined,
    role: 'membro',
    document: '888.777.666-55',
    email: 'samuel.dias@gmail.com',
    phone: '(21) 91111-9999',
    address: 'Rua São Lourenço, 33 - Fonseca, Niterói - RJ',
    maritalStatus: 'solteiro',
    gender: 'masculino',
    ministerialHistory: [
      'Batizado em águas em 2018'
    ],
    notes: 'Afastado das atividades religiosas por motivos profissionais de viagem.',
    discipuladoCompleted: false,
    fatherName: 'Paulo Dias',
    motherName: 'Ester Lucas Dias'
  },
  {
    id: 'm-10',
    name: 'Ester Pinheiro Gouveia',
    churchId: 'ch-betel',
    status: 'ativo',
    birthDate: '1985-04-12',
    baptismDate: '2002-11-23',
    consecrationDate: undefined,
    role: 'membro',
    document: '222.333.444-55',
    email: 'ester.gouveia@outlook.com',
    phone: '(21) 90000-1234',
    address: 'Rua Gavião Peixoto, 400 - Icaraí, Niterói - RJ',
    maritalStatus: 'casado',
    gender: 'feminino',
    ministerialHistory: [
      'Batizada em 2002',
      'Auxiliar do Departamento Feminino em Betel'
    ],
    notes: 'Auxilia na cozinha nos dias de confraternização e eventos de Betel.',
    discipuladoCompleted: true,
    fatherName: 'Pedro Pinheiro',
    motherName: 'Margarida Pinheiro'
  }
];

export const INITIAL_VISITORS: Visitor[] = [
  {
    id: 'v-1',
    name: 'Rodrigo Faro Nogueira',
    churchId: 'ch-matriz',
    phone: '(21) 98877-6655',
    email: 'rodrigo.faro@gmail.com',
    visitDate: '2026-06-15',
    invitedBy: 'Jefferson Souza (Diácono)',
    notes: 'Gostou muito do louvor e pediu visita pastoral na sua residência.',
    status: 'pendente'
  },
  {
    id: 'v-2',
    name: 'Beatriz Vasconcellos',
    churchId: 'ch-betel',
    phone: '(21) 97766-5544',
    email: 'beatriz.v@hotmail.com',
    visitDate: '2026-06-22',
    invitedBy: 'Ester Gouveia',
    notes: 'Evangélica de outra denominação se mudando para o bairro, querendo congregar.',
    status: 'integrado'
  },
  {
    id: 'v-3',
    name: 'Wellington de Souza Cruz',
    churchId: 'ch-filadelfia',
    phone: '(21) 96655-4433',
    email: 'well.cruz@gmail.com',
    visitDate: '2026-06-29',
    invitedBy: undefined,
    notes: 'Entrou pela primeira vez. Recebeu uma Bíblia de presente da igreja.',
    status: 'pendente'
  }
];

export const INITIAL_CLASSES: EbdClass[] = [
  {
    id: 'cl-adultos',
    name: 'Classe Vida Cristã (Adultos)',
    churchId: 'ch-matriz',
    teacherName: 'Pr. Antônio Silva',
    ageGroup: 'Acima de 18 anos',
    room: 'Templo Principal'
  },
  {
    id: 'cl-jovens',
    name: 'Classe Conexão Jovem',
    churchId: 'ch-matriz',
    teacherName: 'Clarice Lispector',
    ageGroup: '15 a 25 anos',
    room: 'Anexo Sala A'
  },
  {
    id: 'cl-crianças',
    name: 'Classe Pequenos Discípulos',
    churchId: 'ch-matriz',
    teacherName: 'Clarice Lispector',
    ageGroup: '4 a 12 anos',
    room: 'Sala Infantil'
  },
  {
    id: 'cl-betel-geral',
    name: 'Classe Discipulado Betel',
    churchId: 'ch-betel',
    teacherName: 'Ev. Marcos Santos',
    ageGroup: 'Geral',
    room: 'Templo Betel'
  },
  {
    id: 'cl-filadelfia-geral',
    name: 'Classe Geral Filadélfia',
    churchId: 'ch-filadelfia',
    teacherName: 'Presb. Ricardo Mendes',
    ageGroup: 'Geral',
    room: 'Templo Principal'
  }
];

export const INITIAL_ENROLLMENTS: EbdEnrollment[] = [
  { id: 'en-1', classId: 'cl-adultos', memberId: 'm-1', enrolledAt: '2026-01-10' },
  { id: 'en-2', classId: 'cl-adultos', memberId: 'm-4', enrolledAt: '2026-01-10' },
  { id: 'en-3', classId: 'cl-jovens', memberId: 'm-3', enrolledAt: '2026-01-12' },
  { id: 'en-4', classId: 'cl-betel-geral', memberId: 'm-2', enrolledAt: '2026-01-15' },
  { id: 'en-5', classId: 'cl-betel-geral', memberId: 'm-5', enrolledAt: '2026-01-15' },
  { id: 'en-6', classId: 'cl-betel-geral', memberId: 'm-10', enrolledAt: '2026-01-20' },
  { id: 'en-7', classId: 'cl-filadelfia-geral', memberId: 'm-6', enrolledAt: '2026-01-18' },
  { id: 'en-8', classId: 'cl-filadelfia-geral', memberId: 'm-7', enrolledAt: '2026-01-18' },
  { id: 'en-9', classId: 'cl-filadelfia-geral', memberId: 'm-8', enrolledAt: '2026-01-18' }
];

export const INITIAL_ATTENDANCES: EbdAttendance[] = [
  {
    id: 'att-1',
    classId: 'cl-adultos',
    date: '2026-06-21',
    presentMemberIds: ['m-1', 'm-4'],
    absentMemberIds: [],
    lessonTopic: 'A Importância da Oração no Lar',
    bibleReadCount: 2,
    offeringAmount: 45.50
  },
  {
    id: 'att-2',
    classId: 'cl-adultos',
    date: '2026-06-28',
    presentMemberIds: ['m-1'],
    absentMemberIds: ['m-4'],
    lessonTopic: 'Os Frutos do Espírito e Seus Efeitos',
    bibleReadCount: 1,
    offeringAmount: 32.00
  },
  {
    id: 'att-3',
    classId: 'cl-betel-geral',
    date: '2026-06-28',
    presentMemberIds: ['m-2', 'm-5', 'm-10'],
    absentMemberIds: [],
    lessonTopic: 'Introdução ao Discipulado Eficaz',
    bibleReadCount: 3,
    offeringAmount: 25.00
  },
  {
    id: 'att-4',
    classId: 'cl-filadelfia-geral',
    date: '2026-06-28',
    presentMemberIds: ['m-6', 'm-8'],
    absentMemberIds: ['m-7'],
    lessonTopic: 'Aliança e Compromisso com a Igreja',
    bibleReadCount: 2,
    offeringAmount: 18.00
  }
];

export const INITIAL_LESSON_REQUESTS: EbdLessonRequest[] = [
  {
    id: 'lr-1',
    classId: 'cl-adultos',
    requestedBy: 'Pr. Antônio Silva',
    lessonTitle: 'Revista CPAD Adultos - 3º Trimestre 2026',
    quantity: 40,
    status: 'aprovado',
    orderDate: '2026-06-15'
  },
  {
    id: 'lr-2',
    classId: 'cl-jovens',
    requestedBy: 'Clarice Lispector',
    lessonTitle: 'Revista CPAD Jovens - Conectados em Deus',
    quantity: 25,
    status: 'pendente',
    orderDate: '2026-06-28'
  },
  {
    id: 'lr-3',
    classId: 'cl-betel-geral',
    requestedBy: 'Ev. Marcos Santos',
    lessonTitle: 'Lições Bíblicas CPAD - Discipulado de Adultos',
    quantity: 15,
    status: 'entregue',
    orderDate: '2026-05-10'
  }
];

export const INITIAL_ACCOUNTS: FinancialAccount[] = [
  {
    id: 'acc-caixa-matriz',
    name: 'Caixa Local - Matriz',
    type: 'caixa',
    balance: 4850.25
  },
  {
    id: 'acc-itau-matriz',
    name: 'Conta Corrente Itaú - Matriz',
    type: 'banco',
    balance: 45780.40,
    bankName: 'Itaú Unibanco',
    accountNumber: 'Ag: 0124 C/C: 98765-4'
  },
  {
    id: 'acc-caixa-betel',
    name: 'Caixa Local - Betel',
    type: 'caixa',
    balance: 1240.00
  },
  {
    id: 'acc-caixa-filadelfia',
    name: 'Caixa Local - Filadélfia',
    type: 'caixa',
    balance: 950.00
  }
];

export const INITIAL_FINANCIAL_RECORDS: FinancialRecord[] = [
  {
    id: 'f-1',
    churchId: 'ch-matriz',
    type: 'receita',
    category: 'Dízimo',
    amount: 1500.00,
    date: '2026-06-05',
    description: 'Dízimo do Pr. Antônio Silva de Oliveira',
    paymentMethod: 'pix',
    accountId: 'acc-itau-matriz',
    memberId: 'm-1',
    status: 'pago',
    receiptNumber: 'REC-2026-0001'
  },
  {
    id: 'f-2',
    churchId: 'ch-matriz',
    type: 'receita',
    category: 'Dízimo',
    amount: 850.00,
    date: '2026-06-10',
    description: 'Dízimo de Clarice Lispector',
    paymentMethod: 'transferência',
    accountId: 'acc-itau-matriz',
    memberId: 'm-3',
    status: 'pago',
    receiptNumber: 'REC-2026-0002'
  },
  {
    id: 'f-3',
    churchId: 'ch-matriz',
    type: 'receita',
    category: 'Oferta',
    amount: 1245.50,
    date: '2026-06-21',
    description: 'Oferta Geral Culto de Celebração de Domingo',
    paymentMethod: 'dinheiro',
    accountId: 'acc-caixa-matriz',
    status: 'pago',
    receiptNumber: 'REC-2026-0003'
  },
  {
    id: 'f-4',
    churchId: 'ch-matriz',
    type: 'despesa',
    category: 'Energia Elétrica',
    amount: 720.40,
    date: '2026-06-12',
    description: 'Fatura de Energia Elétrica Light S.A. - Templo Sede',
    paymentMethod: 'pix',
    accountId: 'acc-itau-matriz',
    status: 'pago'
  },
  {
    id: 'f-5',
    churchId: 'ch-matriz',
    type: 'despesa',
    category: 'Aluguel de Imóvel',
    amount: 3200.00,
    date: '2026-06-01',
    description: 'Aluguel do Salão Comercial Matriz',
    paymentMethod: 'boleto',
    accountId: 'acc-itau-matriz',
    status: 'pago'
  },
  {
    id: 'f-6',
    churchId: 'ch-betel',
    type: 'receita',
    category: 'Dízimo',
    amount: 600.00,
    date: '2026-06-10',
    description: 'Dízimo de Ester Pinheiro Gouveia',
    paymentMethod: 'pix',
    accountId: 'acc-caixa-betel',
    memberId: 'm-10',
    status: 'pago',
    receiptNumber: 'REC-2026-0004'
  },
  {
    id: 'f-7',
    churchId: 'ch-betel',
    type: 'receita',
    category: 'Oferta',
    amount: 640.00,
    date: '2026-06-21',
    description: 'Oferta Culto de Confraternização',
    paymentMethod: 'dinheiro',
    accountId: 'acc-caixa-betel',
    status: 'pago',
    receiptNumber: 'REC-2026-0005'
  },
  {
    id: 'f-8',
    churchId: 'ch-betel',
    type: 'despesa',
    category: 'Água e Saneamento',
    amount: 150.00,
    date: '2026-06-18',
    description: 'Conta de Água Cedae - Betel',
    paymentMethod: 'dinheiro',
    accountId: 'acc-caixa-betel',
    status: 'pago'
  },
  {
    id: 'f-9',
    churchId: 'ch-filadelfia',
    type: 'receita',
    category: 'Oferta',
    amount: 950.00,
    date: '2026-06-28',
    description: 'Oferta Missionária de Filadélfia',
    paymentMethod: 'dinheiro',
    accountId: 'acc-caixa-filadelfia',
    status: 'pago',
    receiptNumber: 'REC-2026-0006'
  }
];

export const INITIAL_INVENTORY: InventoryItem[] = [
  {
    id: 'inv-1',
    churchId: 'ch-matriz',
    name: 'Mesa de Som Behringer X32',
    category: 'Som',
    quantity: 1,
    minQuantity: 1,
    value: 18500.00,
    status: 'bom',
    lastInventoryDate: '2026-05-15',
    code: 'PAT-0001'
  },
  {
    id: 'inv-2',
    churchId: 'ch-matriz',
    name: 'Projetor Epson PowerLite X49',
    category: 'Escritório',
    quantity: 2,
    minQuantity: 1,
    value: 3200.00,
    status: 'bom',
    lastInventoryDate: '2026-05-15',
    code: 'PAT-0002'
  },
  {
    id: 'inv-3',
    churchId: 'ch-matriz',
    name: 'Cadeira Plástica Reforçada Preta',
    category: 'Cadeiras',
    quantity: 250,
    minQuantity: 200,
    value: 65.00,
    status: 'bom',
    lastInventoryDate: '2026-05-20',
    code: 'PAT-0003'
  },
  {
    id: 'inv-4',
    churchId: 'ch-betel',
    name: 'Teclado Roland XPS-10',
    category: 'Instrumentos',
    quantity: 1,
    minQuantity: 1,
    value: 5400.00,
    status: 'bom',
    lastInventoryDate: '2026-04-12',
    code: 'PAT-0004'
  },
  {
    id: 'inv-5',
    churchId: 'ch-betel',
    name: 'Caixa de Som Ativa JBL JS121A',
    category: 'Som',
    quantity: 2,
    minQuantity: 2,
    value: 1800.00,
    status: 'manutencao',
    lastInventoryDate: '2026-06-10',
    code: 'PAT-0005'
  }
];

export const INITIAL_EVENTS: ChurchEvent[] = [
  {
    id: 'ev-1',
    churchId: 'ch-matriz',
    title: 'Grande Culto de Celebração de Domingo',
    description: 'Culto da família com louvor, adoração e ministração da palavra.',
    date: '2026-07-05',
    startTime: '19:00',
    endTime: '21:00',
    location: 'Templo Sede',
    isRecurring: true,
    type: 'culto'
  },
  {
    id: 'ev-2',
    churchId: 'ch-matriz',
    title: 'Culto de Doutrina e Ensino Bíblico',
    description: 'Estudo aprofundado das escrituras com Pr. Antônio.',
    date: '2026-07-07',
    startTime: '19:30',
    endTime: '21:00',
    location: 'Templo Sede',
    isRecurring: true,
    type: 'culto'
  },
  {
    id: 'ev-3',
    churchId: 'ch-matriz',
    title: 'Reunião de Oração e Clamor da Tarde',
    description: 'Momento de intercessão da igreja e círculo de oração.',
    date: '2026-07-09',
    startTime: '15:00',
    endTime: '16:30',
    location: 'Auditório Anexo B',
    isRecurring: true,
    type: 'reuniao'
  },
  {
    id: 'ev-4',
    churchId: 'ch-betel',
    title: 'Culto de Libertação de Betel',
    description: 'Campanha de Milagres e Libertação.',
    date: '2026-07-05',
    startTime: '19:00',
    endTime: '21:00',
    location: 'Templo Betel',
    isRecurring: true,
    type: 'culto'
  },
  {
    id: 'ev-5',
    churchId: 'ch-filadelfia',
    title: 'Vigília de Adoração e Poder',
    description: 'Vigília local com congregações unidas.',
    date: '2026-07-10',
    startTime: '22:00',
    endTime: '01:30',
    location: 'Filadélfia Templo',
    isRecurring: false,
    type: 'evento_social'
  }
];

export const INITIAL_AUDIT_LOGS: AuditLog[] = [
  {
    id: 'log-1',
    userId: 'usr-admin',
    userName: 'Antônio Silva',
    action: 'Login no Sistema',
    ip: '192.168.1.100',
    date: '2026-07-04T08:00:00-03:00',
    churchId: 'ch-matriz',
    details: 'Login efetuado com sucesso via desktop Chrome'
  },
  {
    id: 'log-2',
    userId: 'usr-admin',
    userName: 'Antônio Silva',
    action: 'Lançamento de Dízimo',
    ip: '192.168.1.100',
    date: '2026-07-04T08:15:00-03:00',
    churchId: 'ch-matriz',
    details: 'Dízimo do membro Clarice Lispector no valor de R$ 850,00 registrado.'
  },
  {
    id: 'log-3',
    userId: 'usr-secretaria',
    userName: 'Mariana Costa',
    action: 'Login no Sistema',
    ip: '192.168.1.205',
    date: '2026-07-04T08:10:00-03:00',
    churchId: 'ch-betel',
    details: 'Login efetuado com sucesso via celular Safari'
  }
];

export const INITIAL_PATRIMONIO: PatrimonioItem[] = [
  {
    id: 'pat-1',
    churchId: 'ch-matriz',
    name: 'Mesa de Som Behringer X32',
    category: 'Equipamentos de Som',
    acquisitionDate: '2025-05-15',
    acquisitionValue: 18500.00,
    condition: 'excelente',
    serialNumber: 'X32-98432-BR',
    roomLocation: 'Cabine de Som Sede'
  },
  {
    id: 'pat-2',
    churchId: 'ch-matriz',
    name: 'Projetor Epson PowerLite X49',
    category: 'Iluminação e Vídeo',
    acquisitionDate: '2025-08-10',
    acquisitionValue: 3200.00,
    condition: 'bom',
    serialNumber: 'EPS-X49-2025',
    roomLocation: 'Altar Principal'
  },
  {
    id: 'pat-3',
    churchId: 'ch-matriz',
    name: 'Cadeira Plástica Reforçada Preta',
    category: 'Mobiliário e Assentos',
    acquisitionDate: '2024-11-20',
    acquisitionValue: 65.00,
    condition: 'bom',
    serialNumber: 'CAD-PRE-2024',
    roomLocation: 'Nave do Templo'
  },
  {
    id: 'pat-4',
    churchId: 'ch-betel',
    name: 'Teclado Roland XPS-10',
    category: 'Instrumentos Musicais',
    acquisitionDate: '2025-04-12',
    acquisitionValue: 5400.00,
    condition: 'excelente',
    serialNumber: 'ROL-XPS10-BETEL',
    roomLocation: 'Púlpito Betel'
  }
];

