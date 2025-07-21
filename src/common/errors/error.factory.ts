import { BadRequestException, NotFoundException } from '@nestjs/common';

export const ErrorFactory = {
  userNotFound: () => new NotFoundException('User not found'),
  passwordsFieldMismatch: () =>
    new BadRequestException('Password fields do not match'),
  existingEmail: () => new BadRequestException('This email has been used'),
  invalidCredentials: () =>
    new BadRequestException('Invalid email or password'),
  permissionError: () =>
    new BadRequestException("You don't permisison to get an API Key"),
  businessError: () =>
    new BadRequestException(
      'Sorry, something happened while fetching your business',
    ),
  campaignError: () =>
    new BadRequestException(
      'Sorry, something happened while fetching your campaign',
    ),
  staffNotFound: () => new NotFoundException('Staff not found'),
};
