import { AuthService } from '../services/auth.service';
import { UserRepository } from '../repositories/user.repository';
import { SessionRepository } from '../repositories/session.repository';
import { AuditLogRepository } from '../repositories/audit-log.repository';

// Mock dependencies
jest.mock('../repositories/user.repository');
jest.mock('../repositories/session.repository');
jest.mock('../repositories/audit-log.repository');

describe('AuthService', () => {
  let authService: AuthService;
  let userRepoMock: jest.Mocked<UserRepository>;
  let sessionRepoMock: jest.Mocked<SessionRepository>;
  let auditRepoMock: jest.Mocked<AuditLogRepository>;

  beforeEach(() => {
    userRepoMock = new UserRepository() as jest.Mocked<UserRepository>;
    sessionRepoMock = new SessionRepository() as jest.Mocked<SessionRepository>;
    auditRepoMock = new AuditLogRepository() as jest.Mocked<AuditLogRepository>;
    
    authService = new AuthService(userRepoMock, sessionRepoMock, auditRepoMock);
  });

  it('should throw if email is already registered', async () => {
    userRepoMock.findByEmail.mockResolvedValue({ id: '123' } as any);

    await expect(authService.register({
      fullName: 'Test User',
      email: 'test@example.com',
      password: 'Password123!',
    })).rejects.toThrow('Email already registered');

    expect(userRepoMock.findByEmail).toHaveBeenCalledWith('test@example.com');
  });
});
