import { UploadFrame, UploadPreview, UploadPicture, UploadImage, UploadBorder, UploadStatus, UploadRemove, UploadEvokeSlot, UploadCount, } from "./primitives/Upload.jsx";
import { emptyFiles } from "./primitives/Upload.jsx";
export { emptyFiles } from "./primitives/Upload.jsx";
import { UploadRoot } from "./primitives/Upload.jsx";
import { Icon } from "./Icon.jsx";
import { Loading } from "./Loading.jsx";
export function Upload(props) {
    return (<UploadRoot {...props} render={({ disabled, className, dimension, style, fileList, previewClassName, preview, reupload, readonly, localeText, imageMode, loadingType, loadingSize, loadingColor, deletable, remove, renderPreviewCover, withinLimit, children, evokeClassName, choose, uploading, progress, uploadText, uploadIcon, limit, showLimitNum, }) => (<UploadFrame className={`ui-upload ${disabled ? 'ui-upload-disabled' : ''} ${className}`} style={{ '--ui-upload-size': `${dimension}px`, ...style }}>
          {fileList.map((file, index) => (<UploadPreview className={`ui-upload-preview ${previewClassName}`} key={`${file.path ?? file.url}-${index}`}>
              <UploadPicture className="ui-upload-picture" bindtap={() => {
                    'background only';
                    void preview(file, index);
                }} accessibility-element accessibility-traits="button" accessibility-label={`${reupload && !readonly ? localeText('upload.retry') : localeText('upload.preview')}${file.name ?? localeText('upload.imageName', { index: index + 1 })}`}>
                <UploadImage src={file.url} mode={imageMode} className="ui-upload-image"/>
              </UploadPicture>
              <UploadBorder className="ui-upload-border" user-interaction-enabled={false} native-interaction-enabled={false}/>
              {file.status === 'loading' || file.status === 'fail' ? (<UploadStatus className="ui-upload-status">
                  {file.status === 'loading' ? (<Loading type={loadingType} size={loadingSize} color={loadingColor}/>) : (<Icon name="close-circle" color="#fff" size={24}/>)}
                  <text>
                    {file.message ??
                        (file.status === 'fail'
                            ? localeText('upload.uploadFailed')
                            : file.percent === undefined
                                ? localeText('upload.loading')
                                : `${Math.round(file.percent)}%`)}
                  </text>
                </UploadStatus>) : null}
              {deletable && !readonly && !disabled && file.status !== 'loading' ? (<UploadRemove className="ui-upload-remove" catchtap={() => {
                        'background only';
                        void remove(file, index);
                    }} accessibility-element accessibility-traits="button" accessibility-label={localeText('upload.deleteLabel', {
                        name: file.name ?? localeText('upload.imageName', { index: index + 1 }),
                    })}>
                  <Icon name="close" size={16} color="#fff"/>
                </UploadRemove>) : null}
              {renderPreviewCover?.({ file, index })}
            </UploadPreview>))}
          {!readonly && withinLimit ? (<UploadEvokeSlot className={`${children ? 'ui-upload-evoke-slot' : 'ui-upload-add'} ${evokeClassName}`} bindtap={() => {
                    'background only';
                    void choose();
                }} accessibility-element accessibility-traits="button" accessibility-label={disabled
                    ? localeText('upload.disabled')
                    : uploading
                        ? localeText('upload.progress', { value: Math.round(progress) })
                        : (uploadText ?? localeText('upload.add'))}>
              {uploading ? (<>
                  <Loading type={loadingType} size={loadingSize}/>
                  <text>{Math.round(progress)}%</text>
                </>) : ((children ?? (<>
                    <Icon name={uploadIcon} size={24} color={disabled ? 'var(--cso-ui-disabled-text)' : 'var(--cso-ui-text-placeholder)'}/>
                    {uploadText ? <text>{uploadText}</text> : null}
                    {limit > 0 && showLimitNum ? (<UploadCount className="ui-upload-count">
                        {fileList.length}/{limit}
                      </UploadCount>) : null}
                  </>)))}
            </UploadEvokeSlot>) : null}
        </UploadFrame>)}/>);
}
