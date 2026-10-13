import { PrismaClient } from "@prisma/client";
import {
  cancelReceivableIfUnpaid,
  syncApprovedBudget,
} from "../src/modules/budgets/services/budget-approval-sync";
import { registerPaymentInTransaction, receiptNumber } from "../src/modules/finance/services/finance.service";
import { hasPermission } from "../src/shared/lib/rbac";

const prisma = new PrismaClient();

async function main() {
  const stamp = Date.now();
  const report: Record<string, unknown> = {};
  try {
    await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: { email: `qa261-${stamp}@exemplo.demo`, name: "QA 26.1" },
      });
      const companyA = await tx.company.create({ data: { name: `QA 26.1 A ${stamp}` } });
      const companyB = await tx.company.create({ data: { name: `QA 26.1 B ${stamp}` } });
      const patientA = await tx.patient.create({
        data: { companyId: companyA.id, name: "Paciente QA A" },
      });
      const patientB = await tx.patient.create({
        data: { companyId: companyB.id, name: "Paciente QA B" },
      });

      const budgetA = await tx.treatmentBudget.create({
        data: {
          companyId: companyA.id,
          patientId: patientA.id,
          createdById: user.id,
          code: `ORC-QA-A-${stamp}`,
          title: "Reabilitação QA",
          status: "APPROVED",
          approvedAt: new Date(),
          approvedById: user.id,
          subtotal: 100,
          discount: 0,
          total: 100,
          items: {
            create: [
              {
                companyId: companyA.id,
                description: "Restauração 16",
                quantity: 1,
                unitPrice: 60,
                discount: 0,
                total: 60,
                status: "APPROVED",
              },
              {
                companyId: companyA.id,
                description: "Profilaxia",
                quantity: 1,
                unitPrice: 40,
                discount: 0,
                total: 40,
                status: "APPROVED",
              },
            ],
          },
        },
      });

      await syncApprovedBudget(tx, companyA.id, user.id, budgetA.id);
      await syncApprovedBudget(tx, companyA.id, user.id, budgetA.id);

      const plansA = await tx.treatmentPlan.count({
        where: { companyId: companyA.id, patientId: patientA.id, deletedAt: null },
      });
      const itemsA = await tx.treatmentPlanItem.count({
        where: { companyId: companyA.id, deletedAt: null, plan: { patientId: patientA.id } },
      });
      const receivablesA = await tx.receivable.count({
        where: { companyId: companyA.id, budgetId: budgetA.id },
      });
      const installmentsA = await tx.installment.count({
        where: { companyId: companyA.id, patientId: patientA.id, deletedAt: null },
      });
      const eventsA = await tx.financeEvent.count({
        where: { companyId: companyA.id, type: "RECEIVABLE_CREATED", receivable: { budgetId: budgetA.id } },
      });

      const budgetB = await tx.treatmentBudget.create({
        data: {
          companyId: companyB.id,
          patientId: patientB.id,
          createdById: user.id,
          code: `ORC-QA-B-${stamp}`,
          title: "Parcial QA",
          status: "PARTIALLY_APPROVED",
          approvedAt: new Date(),
          approvedById: user.id,
          subtotal: 100,
          discount: 0,
          total: 100,
          items: {
            create: [
              {
                companyId: companyB.id,
                description: "Canal",
                quantity: 1,
                unitPrice: 70,
                discount: 0,
                total: 70,
                status: "APPROVED",
              },
              {
                companyId: companyB.id,
                description: "Clareamento",
                quantity: 1,
                unitPrice: 30,
                discount: 0,
                total: 30,
                status: "REJECTED",
              },
            ],
          },
        },
      });
      await syncApprovedBudget(tx, companyB.id, user.id, budgetB.id);

      const leak = await tx.receivable.count({
        where: { companyId: companyA.id, patientId: patientB.id },
      });
      const itemsB = await tx.treatmentPlanItem.count({
        where: { companyId: companyB.id, deletedAt: null },
      });
      const receivableB = await tx.receivable.findFirstOrThrow({
        where: { companyId: companyB.id, budgetId: budgetB.id },
        include: { installments: true },
      });
      const installmentB = receivableB.installments[0];
      if (!installmentB) throw new Error("Parcela do recebível parcial não foi criada");
      const paymentInput = {
        installmentId: installmentB.id,
        amount: 70,
        method: "PIX" as const,
        paidAt: new Date().toISOString(),
      };
      const paymentB = await registerPaymentInTransaction(tx, companyB.id, user.id, paymentInput);
      let duplicatePaymentRejected = false;
      try {
        await registerPaymentInTransaction(tx, companyB.id, user.id, paymentInput);
      } catch {
        duplicatePaymentRejected = true;
      }
      let cancellationAfterPaymentBlocked = false;
      try {
        await cancelReceivableIfUnpaid(tx, companyB.id, user.id, budgetB.id);
      } catch {
        cancellationAfterPaymentBlocked = true;
      }
      const paymentsB = await tx.payment.count({
        where: { companyId: companyB.id, installmentId: installmentB.id, deletedAt: null },
      });
      const receiptCode = receiptNumber(paymentB.id);
      const paidReceivableB = await tx.receivable.findFirstOrThrow({
        where: { companyId: companyB.id, budgetId: budgetB.id },
        select: { status: true, receivedAmount: true, balance: true },
      });

      await cancelReceivableIfUnpaid(tx, companyA.id, user.id, budgetA.id);
      const canceled = await tx.receivable.findFirstOrThrow({
        where: { companyId: companyA.id, budgetId: budgetA.id },
      });

      report.result = {
        plansA,
        itemsA,
        receivablesA,
        installmentsA,
        eventsA,
        leak,
        itemsB,
        receivableBTotal: receivableB.total.toFixed(2),
        paidReceivableStatus: paidReceivableB.status,
        paymentCountAfterRetry: paymentsB,
        duplicatePaymentRejected,
        cancellationAfterPaymentBlocked,
        receiptCode,
        canceledStatus: canceled.status,
      };

      if (plansA !== 1 || itemsA !== 2 || receivablesA !== 1 || installmentsA !== 1 || eventsA !== 1) {
        throw new Error(`Idempotência falhou: ${JSON.stringify(report.result)}`);
      }
      if (leak !== 0 || itemsB !== 1 || receivableB.total.toFixed(2) !== "70.00") {
        throw new Error(`Isolamento ou parcial falhou: ${JSON.stringify(report.result)}`);
      }
      if (canceled.status !== "CANCELLED") {
        throw new Error("Cancelamento do recebível em aberto falhou");
      }
      if (
        !duplicatePaymentRejected ||
        !cancellationAfterPaymentBlocked ||
        paymentsB !== 1 ||
        paidReceivableB.status !== "PAID" ||
        paidReceivableB.receivedAmount.toFixed(2) !== "70.00" ||
        !receiptCode.startsWith("REC-")
      ) {
        throw new Error(`Idempotência do pagamento ou recibo falhou: ${JSON.stringify(report.result)}`);
      }

      const rbac = {
        adminCanApprove: hasPermission("ADMIN", "budgets:approve"),
        managerCanApprove: hasPermission("MANAGER", "budgets:approve"),
        employeeCanApprove: hasPermission("EMPLOYEE", "budgets:approve"),
        employeeCanReceive: hasPermission("EMPLOYEE", "finance:receive"),
      };
      report.result = { ...(report.result as object), rbac };
      if (!rbac.adminCanApprove || !rbac.managerCanApprove || rbac.employeeCanApprove || rbac.employeeCanReceive) {
        throw new Error(`Matriz RBAC alterada: ${JSON.stringify(rbac)}`);
      }

      throw new Error("ROLLBACK_QA");
    });
  } catch (error) {
    if (error instanceof Error && error.message === "ROLLBACK_QA") {
      console.log(JSON.stringify(report.result));
      return;
    }
    throw error;
  }
}

main()
  .catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
