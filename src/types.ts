export type UserRole = 'admin' | 'manager' | 'secretary';

export interface Church {
  id: string;
  name: string;
  type: 'matriz' | 'congregacao';
  address: string;
  phone: string;
  pastorName: string;
  email: string;
  cnpj?: string;
  isTrial?: boolean;
  trialExpiresAt?: string;
}

export interface UserPermissions {
  view: boolean;
  create: boolean;
  edit: boolean;
  delete: boolean;
  print: boolean;
  export: boolean;
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  role: UserRole;
  mainChurchId: string;
  authorizedChurchIds: string[];
  status: 'active' | 'inactive';
  permissions: {
    dashboard: UserPermissions;
    membros: UserPermissions;
    ebd: UserPermissions;
    financeiro: UserPermissions;
    patrimonio: UserPermissions;
    eclesiastico: UserPermissions;
    agenda: UserPermissions;
    configuracoes: UserPermissions;
  };
}

export interface Member {
  id: string;
  name: string;
  churchId: string;
  status: 'ativo' | 'inativo' | 'afastado' | 'transferido';
  birthDate: string;
  baptismDate?: string;
  consecrationDate?: string;
  role: 'membro' | 'pastor' | 'presbítero' | 'diácono' | 'auxiliar' | 'cooperador' | 'visitante_regular';
  photo?: string;
  document: string;
  email: string;
  phone: string;
  address: string;
  ministerialHistory: string[];
  maritalStatus: 'solteiro' | 'casado' | 'divorciado' | 'viúvo';
  gender: 'masculino' | 'feminino';
  notes?: string;
  discipuladoCompleted: boolean;
  fatherName?: string;
  motherName?: string;
}

export interface Visitor {
  id: string;
  name: string;
  churchId: string;
  phone: string;
  email: string;
  visitDate: string;
  invitedBy?: string;
  notes?: string;
  status: 'pendente' | 'integrado' | 'afastado';
}

export interface EbdClass {
  id: string;
  name: string;
  churchId: string;
  teacherName: string;
  ageGroup: string;
  room?: string;
}

export interface EbdEnrollment {
  id: string;
  classId: string;
  memberId: string;
  enrolledAt: string;
}

export interface EbdAttendance {
  id: string;
  classId: string;
  date: string;
  presentMemberIds: string[];
  absentMemberIds: string[];
  lessonTopic: string;
  bibleReadCount: number;
  offeringAmount: number;
}

export interface EbdLessonRequest {
  id: string;
  classId: string;
  requestedBy: string;
  lessonTitle: string;
  quantity: number;
  status: 'pendente' | 'aprovado' | 'entregue';
  orderDate: string;
}

export interface FinancialAccount {
  id: string;
  name: string;
  type: 'caixa' | 'banco';
  balance: number;
  bankName?: string;
  accountNumber?: string;
}

export interface FinancialRecord {
  id: string;
  churchId: string;
  type: 'receita' | 'despesa';
  category: string; // e.g. Dízimo, Oferta, Aluguel, Salário, Missões, Luz, Água, Internet, Eventos
  amount: number;
  date: string;
  description: string;
  paymentMethod: 'dinheiro' | 'pix' | 'cartao' | 'boleto' | 'transferência';
  accountId: string; // references FinancialAccount
  memberId?: string; // Optional (linked for tithes/offerings)
  status: 'pago' | 'pendente';
  invoiceUrl?: string;
  receiptNumber?: string;
}

export interface InventoryItem {
  id: string;
  churchId: string;
  name: string;
  category: string; // e.g. Instrumentos, Som, Cadeiras, Escritório, Eletrodomésticos, Livros
  quantity: number;
  minQuantity: number;
  value: number; // Cost value per unit
  status: 'bom' | 'danificado' | 'manutencao';
  lastInventoryDate: string;
  code: string; // Asset code (Patrimônio)
}

export interface InventoryMovement {
  id: string;
  itemId: string;
  type: 'entrada' | 'saida';
  quantity: number;
  date: string;
  reason: string;
}

export interface EclesiasticalDoc {
  id: string;
  type: 'carta_transferencia' | 'carta_recomendacao' | 'credencial' | 'certificado_batismo';
  memberId: string;
  churchId: string;
  issuedAt: string;
  expiresAt?: string;
  content: string;
  docNumber: string;
  signerName: string;
  signerRole: string;
}

export interface ChurchEvent {
  id: string;
  churchId: string;
  title: string;
  description: string;
  date: string;
  startTime?: string;
  endTime?: string;
  location: string;
  isRecurring?: boolean;
  type?: 'culto' | 'reuniao' | 'evento_social' | 'ebd' | 'ensaio';
  category?: string;
  time?: string;
}

export interface AuditLog {
  id: string;
  userId: string;
  userName: string;
  action: string; // e.g. "Cadastrou membro", "Criou lançamento financeiro"
  ip: string;
  date: string;
  churchId: string;
  details?: string;
}

export interface PatrimonioItem {
  id: string;
  churchId: string;
  name: string;
  category: string;
  acquisitionDate: string;
  acquisitionValue?: number;
  condition: 'excelente' | 'bom' | 'manutencao' | 'baixado';
  serialNumber?: string;
  roomLocation?: string;
}

