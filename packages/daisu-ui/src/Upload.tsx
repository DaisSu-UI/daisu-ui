import {
  UploadFrame,
  UploadPreview,
  UploadPicture,
  UploadImage,
  UploadBorder,
  UploadStatus,
  UploadRemove,
  UploadEvokeSlot,
  UploadCount,
} from './primitives/Upload.js';
import { emptyFiles } from './primitives/Upload.js';
export { emptyFiles } from './primitives/Upload.js';
import { UploadRoot } from './primitives/Upload.js';

import type { CSSProperties } from '@lynx-js/types';

import type { ReactNode } from '@lynx-js/react';
import { Icon } from './Icon.js';
import { Loading } from './Loading.js';
import type { LoadingProps } from './Loading.js';

export type UploadFile = {
  url: string;
  name?: string;
  path?: string;
  status?: 'success' | 'loading' | 'fail';
  message?: string;
  percent?: number;
};
/** Selection, credentials, validation and transport belong to the adapter/host. */
export type UploadAdapter = {
  chooseAndUpload: (onProgress: (progress: number) => void) => Promise<UploadFile | null>;
  preview?: (files: readonly UploadFile[], index: number) => void | Promise<void>;
};
export type UploadProps = {
  fileList?: readonly UploadFile[];
  onChange?: (event: { fileList: UploadFile[] }) => void;
  adapter?: UploadAdapter;
  disabled?: boolean;
  readonly?: boolean;
  limit?: number;
  size?: number;
  deletable?: boolean;
  showLimitNum?: boolean;
  reupload?: boolean;
  previewFullImage?: boolean;
  imageMode?: 'aspectFit' | 'aspectFill' | 'scaleToFill' | 'center';
  uploadIcon?: string;
  uploadText?: string;
  loadingType?: LoadingProps['type'];
  loadingSize?: number;
  loadingColor?: string;
  beforeChoose?: (event: {
    fileList: readonly UploadFile[];
    reuploadIndex?: number;
  }) => boolean | Promise<boolean>;
  beforePreview?: (file: UploadFile, index: number) => boolean | Promise<boolean>;
  beforeRemove?: (file: UploadFile, index: number) => boolean | Promise<boolean>;
  onSuccess?: (file: UploadFile) => void;
  onFail?: (error: Error) => void;
  onProgress?: (progress: number) => void;
  onPreview?: (event: { file: UploadFile; index: number }) => void;
  onRemove?: (event: { file: UploadFile; index: number }) => void;
  renderPreviewCover?: (event: { file: UploadFile; index: number }) => ReactNode;
  className?: string;
  evokeClassName?: string;
  previewClassName?: string;
  style?: CSSProperties;
  children?: ReactNode;
};

export function Upload(props: UploadProps) {
  return (
    <UploadRoot
      {...props}
      render={({
        disabled,
        className,
        dimension,
        style,
        fileList,
        previewClassName,
        preview,
        reupload,
        readonly,
        localeText,
        imageMode,
        loadingType,
        loadingSize,
        loadingColor,
        deletable,
        remove,
        renderPreviewCover,
        withinLimit,
        children,
        evokeClassName,
        choose,
        uploading,
        progress,
        uploadText,
        uploadIcon,
        limit,
        showLimitNum,
      }) => (
        <UploadFrame
          className={`ui-upload ${disabled ? 'ui-upload-disabled' : ''} ${className}`}
          style={{ '--ui-upload-size': `${dimension}px`, ...style } as CSSProperties}
        >
          {fileList.map((file, index) => (
            <UploadPreview
              className={`ui-upload-preview ${previewClassName}`}
              key={`${file.path ?? file.url}-${index}`}
            >
              <UploadPicture
                className="ui-upload-picture"
                bindtap={() => {
                  'background only';
                  void preview(file, index);
                }}
                accessibility-element
                accessibility-traits="button"
                accessibility-label={`${reupload && !readonly ? localeText('upload.retry') : localeText('upload.preview')}${file.name ?? localeText('upload.imageName', { index: index + 1 })}`}
              >
                <UploadImage src={file.url} mode={imageMode} className="ui-upload-image" />
              </UploadPicture>
              <UploadBorder className="ui-upload-border" user-interaction-enabled={false} native-interaction-enabled={false} />
              {file.status === 'loading' || file.status === 'fail' ? (
                <UploadStatus className="ui-upload-status">
                  {file.status === 'loading' ? (
                    <Loading type={loadingType} size={loadingSize} color={loadingColor} />
                  ) : (
                    <Icon name="close-circle" color="#fff" size={24} />
                  )}
                  <text>
                    {file.message ??
                      (file.status === 'fail'
                        ? localeText('upload.uploadFailed')
                        : file.percent === undefined
                          ? localeText('upload.loading')
                          : `${Math.round(file.percent)}%`)}
                  </text>
                </UploadStatus>
              ) : null}
              {deletable && !readonly && !disabled && file.status !== 'loading' ? (
                <UploadRemove
                  className="ui-upload-remove"
                  catchtap={() => {
                    'background only';
                    void remove(file, index);
                  }}
                  accessibility-element
                  accessibility-traits="button"
                  accessibility-label={localeText('upload.deleteLabel', {
                    name: file.name ?? localeText('upload.imageName', { index: index + 1 }),
                  })}
                >
                  <Icon name="close" size={16} color="#fff" />
                </UploadRemove>
              ) : null}
              {renderPreviewCover?.({ file, index })}
            </UploadPreview>
          ))}
          {!readonly && withinLimit ? (
            <UploadEvokeSlot
              className={`${children ? 'ui-upload-evoke-slot' : 'ui-upload-add'} ${evokeClassName}`}
              bindtap={() => {
                'background only';
                void choose();
              }}
              accessibility-element
              accessibility-traits="button"
              accessibility-label={
                disabled
                  ? localeText('upload.disabled')
                  : uploading
                    ? localeText('upload.progress', { value: Math.round(progress) })
                    : (uploadText ?? localeText('upload.add'))
              }
            >
              {uploading ? (
                <>
                  <Loading type={loadingType} size={loadingSize} />
                  <text>{Math.round(progress)}%</text>
                </>
              ) : (
                (children ?? (
                  <>
                    <Icon
                      name={uploadIcon}
                      size={24}
                      color={disabled ? 'var(--cso-ui-disabled-text)' : 'var(--cso-ui-text-placeholder)'}
                    />
                    {uploadText ? <text>{uploadText}</text> : null}
                    {limit > 0 && showLimitNum ? (
                      <UploadCount className="ui-upload-count">
                        {fileList.length}/{limit}
                      </UploadCount>
                    ) : null}
                  </>
                ))
              )}
            </UploadEvokeSlot>
          ) : null}
        </UploadFrame>
      )}
    />
  );
}
