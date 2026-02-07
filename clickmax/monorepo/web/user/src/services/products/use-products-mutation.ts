import type {
  CreateDeliverableBody,
  CreateOfferBody,
  CreateProductBody,
  CreateSupportEmailBody,
  ResendSupportEmailValidationBody,
  UpdateDeliverableBody,
  UpdateDeliverableBodyAllOfTwoAnyOfSixEvent,
  UpdateOfferBody,
  ValidateSupportEmailBody,
} from '@clickmax/products-sdk'
import { useMutation } from '@tanstack/react-query'
import { productsRepository } from '@/repository/products-repository'
import { userRepository } from '@/repository/user-repository'
import { baseQueryOptions, queryClient } from '@/shared/api/query-client'

export function useCreateOfferMutation() {
  return useMutation({
    mutationKey: ['create-offer'],
    mutationFn: (payload: CreateOfferBody) => productsRepository.createOffer(payload),
    ...baseQueryOptions,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ['products'],
      })
    },
  })
}

export function useCreateProductMutation() {
  return useMutation({
    mutationKey: ['create-product'],
    mutationFn: (payload: CreateProductBody) => productsRepository.createProduct(payload),
    ...baseQueryOptions,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ['products'],
      })
    },
  })
}

export function useArchiveOfferMutation() {
  return useMutation({
    mutationKey: ['archive-offer'],
    mutationFn: (id: string) => productsRepository.archiveOffer(id),
    ...baseQueryOptions,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ['products'],
      })
    },
  })
}

export function useUnarchiveOfferMutation() {
  return useMutation({
    mutationKey: ['unarchive-offer'],
    mutationFn: (id: string) => productsRepository.unarchiveOffer(id),
    ...baseQueryOptions,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ['products'],
      })
    },
  })
}

export function useOfferUploadsMutation() {
  return useMutation({
    mutationKey: ['offer-uploads'],
    mutationFn: ({
      id,
      type,
      mimetype,
    }: {
      id: string
      type: 'deliverable' | 'checkoutSide' | 'checkoutCover' | 'checkoutProduct'
      mimetype: {
        type: string
      }
    }) =>
      productsRepository.getOfferUploads(id, {
        type,
        mimetype: mimetype.type,
      }),
    ...baseQueryOptions,
  })
}

export function useSignedUrlMutation() {
  return useMutation({
    mutationKey: ['signed-url'],
    mutationFn: ({
      signedUrl,
      payload,
    }: {
      signedUrl: string
      payload: {
        method: string
        body: File
      }
    }) => userRepository.signed(signedUrl, payload),
    ...baseQueryOptions,
  })
}

export function useUpdateOfferCheckoutImagesMutation() {
  return useMutation({
    mutationKey: ['update-offer-checkout-images'],
    mutationFn: ({ id, type, mimetype }: { id: string; type: string; mimetype: File }) =>
      productsRepository.updateOfferCheckoutImages(id, {
        imageType:
          type === 'checkoutCover' ? 'cover' : type === 'checkoutSide' ? 'side' : 'product',
        size: String(mimetype.size),
        title: mimetype.name,
        type: mimetype.type,
      }),
    ...baseQueryOptions,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ['product'],
      })
    },
  })
}

export function useEditOfferMutation() {
  return useMutation({
    mutationKey: ['edit-offer'],
    mutationFn: ({ id, updateOfferBody }: { id: string; updateOfferBody: UpdateOfferBody }) =>
      productsRepository.updateOffer(id, updateOfferBody),
    ...baseQueryOptions,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ['products'],
      })
    },
  })
}

export function useDeleteOfferMutation() {
  return useMutation({
    mutationKey: ['delete-offer'],
    mutationFn: (id: string) => productsRepository.deleteOffer(id),
    ...baseQueryOptions,
  })
}

export function useDeleteImageMutation() {
  return useMutation({
    mutationKey: ['delete-image'],
    mutationFn: ({ id, type }: { id: string; type: string }) =>
      productsRepository.updateOfferCheckoutImages(id, {
        imageType:
          type === 'checkoutCover' ? 'cover' : type === 'checkoutSide' ? 'side' : 'product',
        size: undefined,
        title: undefined,
        type: undefined,
      }),
    ...baseQueryOptions,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ['product'],
      })
    },
  })
}

export function useDeleteDeliverableMutation() {
  return useMutation({
    mutationKey: ['delete-delivery'],
    mutationFn: (id: string) => productsRepository.deleteDeliverable(id),
    ...baseQueryOptions,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ['product'],
      })
    },
  })
}

export function useUpdateDeliverableMutation() {
  return useMutation({
    mutationKey: ['update-deliverable'],
    mutationFn: ({
      id,
      updateDeliverableBody,
    }: {
      id: string
      updateDeliverableBody: UpdateDeliverableBody & {
        url?: string
        event?: UpdateDeliverableBodyAllOfTwoAnyOfSixEvent
      }
    }) => productsRepository.updateDeliverable(id, updateDeliverableBody),
    ...baseQueryOptions,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ['product'],
      })
    },
  })
}

export function useCreateDeliverableMutation() {
  return useMutation({
    mutationKey: ['create-deliverable'],
    mutationFn: ({
      createDeliverableBody,
    }: {
      createDeliverableBody: CreateDeliverableBody & { url?: string }
    }) => productsRepository.createDeliverable(createDeliverableBody),
    ...baseQueryOptions,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ['product'],
      })
    },
  })
}

export function useCreateSupportEmailMutation() {
  return useMutation({
    mutationKey: ['create-support-email'],
    mutationFn: ({ createSupportEmailBody }: { createSupportEmailBody: CreateSupportEmailBody }) =>
      productsRepository.createSupportEmail(createSupportEmailBody),
    ...baseQueryOptions,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ['list-support-emails'],
      })
    },
  })
}

export function useResendSupportEmailValidationMutation() {
  return useMutation({
    mutationKey: ['resend-support-email-validation'],
    mutationFn: ({
      resendSupportEmailValidationBody,
    }: {
      resendSupportEmailValidationBody: ResendSupportEmailValidationBody
    }) => productsRepository.resendSupportEmailValidation(resendSupportEmailValidationBody),
    ...baseQueryOptions,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ['list-support-emails'],
      })
    },
  })
}

export function useValidateSupportEmailMutation() {
  return useMutation({
    mutationKey: ['validate-support-email'],
    mutationFn: ({
      validateSupportEmailBody,
    }: {
      validateSupportEmailBody: ValidateSupportEmailBody
    }) => productsRepository.validateSupportEmail(validateSupportEmailBody),
    ...baseQueryOptions,
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ['list-support-emails'],
      })
    },
  })
}

export function useGetOfferUploadsMutation() {
  return useMutation({
    mutationKey: ['create-deliverable'],
    mutationFn: ({
      productId,
      type,
      file,
    }: {
      productId: string
      type: 'deliverable' | 'checkoutSide' | 'checkoutCover' | 'checkoutProduct'
      file: File
    }) =>
      productsRepository.getOfferUploads(productId, {
        type,
        mimetype: file?.type,
      }),
    ...baseQueryOptions,
  })
}
