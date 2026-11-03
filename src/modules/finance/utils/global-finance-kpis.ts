import { Prisma } from "@prisma/client";

const dec = (value: number | string | Prisma.Decimal) => new Prisma.Decimal(value);

export function sumDecimal(values: Prisma.Decimal[]): Prisma.Decimal {
  return values.reduce((acc, value) => acc.plus(value), dec(0));
}

export function formatDecimalMoney(value: Prisma.Decimal): string {
  return value.toFixed(2);
}

export function periodCashBalance(received: Prisma.Decimal, paidOut: Prisma.Decimal): Prisma.Decimal {
  return received.minus(paidOut);
}
