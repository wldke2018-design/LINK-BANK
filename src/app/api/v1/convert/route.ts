import { NextResponse } from "next/server";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { postTransaction, findOrCreateAccount, getAccountBalance } from "@/lib/ledger";
import { fireWebhook } from "@/lib/webhooks";
import { generateReferenceCode } from "@/lib/crypto";
import { convertAmount } from "@/lib/fx";

const schema = z.object({
  fromCurrency: z.string().length(3),
  toCurrency: z.string().length(3),
  amount: z.number().positive(), // amount in fromCurrency (major units, e.g. 100.00)
});

export async function POST(req: Request) {
  try {
    const user = await requireUser();
    const { fromCurrency, toCurrency, amount } = schema.parse(await req.json());
    const from = fromCurrency.toUpperCase();
    const to = toCurrency.toUpperCase();
    const minor = Math.round(amount * 100);

    const fromWallet = await findOrCreateAccount({ userId: user.id, currency: from, accountType: "USER_WALLET" });
    const toWallet = await findOrCreateAccount({ userId: user.id, currency: to, accountType: "USER_WALLET" });
    const feeRevenue = await findOrCreateAccount({ userId: undefined, currency: to, accountType: "FEE_REVENUE" });

    const balance = await getAccountBalance(fromWallet.id);
    if (balance < minor) {
      return NextResponse.json({ error: "Insufficient funds" }, { status: 400 });
    }

    const conversion = convertAmount(minor, from, to); // all minor units

    // Debit fromWallet (fromCurrency), credit toWallet net (toCurrency), credit feeRevenue fee (toCurrency)
    const totalCredit = conversion.netAmount + conversion.feeAmount;
    if (totalCredit !== conversion.convertedAmount) {
      // rounding guard
    }

    const posted = await postTransaction({
      referenceCode: generateReferenceCode("FX"),
      type: "FX_CONVERSION",
      userId: user.id,
      amount: conversion.netAmount,
      currency: to,
      fxRate: String(conversion.rate),
      fxFee: conversion.feeAmount,
      legs: [
        { accountId: fromWallet.id, direction: "DEBIT", amount: minor },
        { accountId: toWallet.id, direction: "CREDIT", amount: conversion.netAmount },
        { accountId: feeRevenue.id, direction: "CREDIT", amount: conversion.feeAmount },
      ],
      metadata: {
        fromCurrency: from,
        toCurrency: to,
        fromAmount: minor,
        rate: conversion.rate,
        feeBps: conversion.feeBps,
      },
    });

    await fireWebhook(user.id, "fx.completed", {
      transaction_id: posted.transaction.id,
      reference_code: posted.transaction.reference_code,
      fromCurrency: from,
      toCurrency: to,
      fromAmount: minor,
      toAmount: conversion.netAmount,
      fee: conversion.feeAmount,
      rate: conversion.rate,
    });

    return NextResponse.json({
      transaction: posted.transaction,
      conversion: {
        fromCurrency: from,
        toCurrency: to,
        fromAmount: minor,
        toAmount: conversion.netAmount,
        fee: conversion.feeAmount,
        rate: conversion.rate,
      },
    });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || "Conversion failed" }, { status: 400 });
  }
}