export const prisma = {
  $connect: jest.fn(),
  $disconnect: jest.fn(),
};

jest.mock('../config/prisma', () => ({
  prisma,
}));
