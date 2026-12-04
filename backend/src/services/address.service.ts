// list Addresses

import { prisma } from "../config/prisma.js";
import type {
  CreateAddressData,
  UpdateAddressData,
} from "../schemas/address.schema.js";
import ApiError from "../utils/ApiError.js";

// List all adress: Read Opeartion from this CRUD..
// PURPOSE :Fetch all saved addresses belonging to a particular customer and return them in a useful order.
export const listAddresses = async (userId: number) => {
  return prisma.addresses.findMany({
    where: {
      user_id: userId,
    },
    orderBy: [
      { is_default: "desc" }, //default addresses first
      { created_at: "desc" }, //then newest addresses.
    ],
  });
};


// create address : Save a new address and manage default selection
export const createAddress = async (
  userId: number,
  data: CreateAddressData,
) => {
  // A transaction makes both operations behave as one unit, either both pass or both fail
  return prisma.$transaction(async (tx) => {
    const existingAddressCount = await tx.addresses.count({
      where: {
        user_id: userId,
      },
    });

    const shouldBeDefault = existingAddressCount === 0 ? true : data.isDefault;

    if (shouldBeDefault) {
      await tx.addresses.updateMany({
        where: {
          user_id: userId,
          is_default: true,
        },
        data: {
          is_default: false,
        },
      });
    }

    return tx.addresses.create({
      data: {
        user_id: userId,
        full_name: data.fullName,
        phone: data.phone,

        line1: data.line1,
        city: data.city,
        pincode: data.pincode,
        landmark: data.landmark,
        is_default: shouldBeDefault,
      },
    });
  });
};

// update the address: Modify an existing address

export const updateAddress = async (
  userId: number,
  addressId: number,
  data: UpdateAddressData,
) => {
  const existingAddress = await prisma.addresses.findFirst({
    where: {
      user_id: userId,
      id: addressId,
    },
  });

  if (!existingAddress) {
    throw new ApiError(404, "Address not found");
  }

  return prisma.$transaction(async (tx) => {
    if (data.isDefault === true) {
      await tx.addresses.updateMany({
        where: {
          user_id: userId,
          is_default: true,
        },
        data: {
          is_default: false,
        },
      });
    }

    return tx.addresses.update({
      where: {
        id: addressId,
      },
      data: {
        full_name: data.fullName,
        phone: data.phone,
        line1: data.line1,
        city: data.city,
        pincode: data.pincode,
        landmark: data.landmark,
        is_default: data.isDefault === true ? true : existingAddress.is_default,
      },
    });
  });
};

// delete Adderess:emove an address and select a replacement default if needed

export const deleteAddress = async (userId: number, addressId: number) => {
  const existingAddress = await prisma.addresses.findFirst({
    where: {
      id: addressId,
      user_id: userId,
    },
  });

  if (!existingAddress) {
    throw new ApiError(404, "Address not found");
  }

  return prisma.$transaction(async (tx) => {
    await tx.addresses.delete({
      where: {
        id: addressId,
      },
    });

    if (existingAddress.is_default) {
      // Find and promote the newest remaining address
      const replacementAddress = await tx.addresses.findFirst({
        where: {
          user_id: userId,
          is_default: false,
        },
        orderBy: {
          created_at: "desc",
        },
      });

      // If the customer has no other addresses, this query returns null
      if (replacementAddress) {
        await tx.addresses.update({
          where: {
            id: replacementAddress.id,
          },
          data: {
            is_default: true,
          },
        });
      }
    }
  });
};
