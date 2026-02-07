import { FileDrop } from '@clickmax/user/components/molecules'
import { Button, Icons, Typography } from '@/components/atoms'
import { cn } from "@/utils/classnames";
import { useState, useCallback } from "react";

export default {
  title: 'Components/Molecules/FileDrop',
  component: FileDrop,
  tags: ['autodocs'],
  argTypes: {
    fileDropConfig: {
      description: 'Objeto de configuração do FileDrop, segue o formato apresentado no link: https://react-dropzone.js.org/.'
    },
    onError: {
      description: 'CB executado quando um arquivo é rejeitado.'
    },
    onSuccess: {
      description: 'CB executado quando um arquivo é aceito.'
    },
    onReset: {
      description: 'CB executado quando o erro ou sucesso deixa de existir.'
    },
    onDrag: {
      description: 'CB que contém uma váriavel que controla o estado de isDragging.'
    }
  },
}

export const Default = {
  render: (args) => {
    function Preview({ files, removeFile }) {
      return (
        <div
          className={cn("w-fit", "rounded-lg border-2 border-[#BDCEDD]")}
        >
          <img src={URL.createObjectURL(files[0])} alt="" />
          <Button onClick={() => removeFile(0)}>Remove</Button>
        </div>
      );
    };

    function Input({ isDragActive }) {
      return (
        <div className="flex flex-col items-center justify-center px-6 py-[84px] w-[258px] h-[380px]">
          {isDragActive ? (
            <Typography.Title
              className={cn(
                "font-semibold text-base text-heading text-center"
              )}
            >
              Solte para adicionar
            </Typography.Title>
          ) : (
            <div className="flex flex-col gap-4 justify-center items-center">
              <Icons.PhotoPlus width={64} height={64} />
              <Typography.Title
                className={cn(
                  "font-semibold text-base text-heading text-center"
                )}
              >
                Arraste e solte ou{" "}
                <span className="text-primary-max">carregue um arquivo</span>
              </Typography.Title>
              <Typography.Title
                className={cn(
                  "font-medium text-xs text-subtitle text-center"
                )}
              >
                Carregue imagens em PNG ou JPG com até 56MB
              </Typography.Title>
              <Typography.Title
                className={cn(
                  "font-medium text-xs text-subtitle text-center"
                )}
              >
                Dimensões recomendadas: 258 x 380px
              </Typography.Title>
            </div>
          )}
        </div>
      )
    }

    const [files, setFiles] = useState([])
    const [isDragActive, setIsDragActive] = useState(false)
    const [hasError, setHasError] = useState(false)

    const removeFile = useCallback(
      (fileIndex) => {
        setFiles((files) => files.filter((_, index) => index !== fileIndex));
      },
      [files]
    );

    return (
      <div className='flex gap-4'>
        <FileDrop
          onError={() => {
            setHasError(true)
          }}
          onReset={() => {
            setHasError(false)
          }}
          onDrag={(isDragActive) => {
            setIsDragActive(isDragActive)
          }}
          fileDropConfig={{
            onDrop: (files) => {
              setFiles(files)
            },
            accept: {
              "image/*": [".png", ".jpg"]
            },
            maxFiles: 1
          }}
          className={cn(
            hasError ? "border-error-light" : "border-[#BDCEDD]",
            "w-fit h-fit",
            "rounded-lg border-dashed border-2"
          )}
        >
          <Input isDragActive={isDragActive} />
        </FileDrop>
        {files.length > 0 && <Preview files={files} removeFile={removeFile} />}
      </div>
    )
  },
}
