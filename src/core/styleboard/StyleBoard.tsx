import React from 'react';
import {AbsoluteFill, CalculateMetadataFunction, Img, staticFile} from 'remotion';
import {theme} from '../theme';

/** 一种风格的样张：一列，包含若干张截图（相对 public/ 的路径） */
export type StyleBoardColumn = {
  /** 例如"A 科技深色" */
  label: string;
  /** 一句话说明这种风格适合什么 */
  desc: string;
  images: {file: string; caption: string}[];
};

export type StyleBoardProps = {
  title: string;
  portrait: boolean;
  columns: StyleBoardColumn[];
};

const PAD = 40;
const HEADER = 100;
const COL_HEADER = 120;
const GAP = 30;

const thumbSize = (portrait: boolean) => (portrait ? {w: 480, h: 853} : {w: 880, h: 495});

/** 风格样张对比图：每种风格一列，从上到下是片头和代表性步骤的截图 */
export const StyleBoard: React.FC<StyleBoardProps> = ({title, portrait, columns}) => {
  const {w, h} = thumbSize(portrait);
  return (
    <AbsoluteFill style={{backgroundColor: '#e9ecef', fontFamily: theme.font, padding: PAD}}>
      <div style={{height: HEADER, fontSize: 48, fontWeight: 900, color: '#212529'}}>
        风格样张：{title.replace(/\n/g, ' ')}
      </div>
      <div style={{display: 'flex', gap: PAD}}>
        {columns.map((col) => (
          <div key={col.label} style={{width: w, display: 'flex', flexDirection: 'column', gap: GAP}}>
            <div style={{height: COL_HEADER - GAP}}>
              <div style={{fontSize: 44, fontWeight: 900, color: '#1c7ed6'}}>{col.label}</div>
              <div style={{fontSize: 26, color: '#495057', marginTop: 6}}>{col.desc}</div>
            </div>
            {col.images.map((img) => (
              <div
                key={img.file}
                style={{
                  position: 'relative',
                  width: w,
                  height: h,
                  borderRadius: 18,
                  overflow: 'hidden',
                  boxShadow: '0 6px 18px rgba(0,0,0,0.25)',
                }}
              >
                <Img src={staticFile(img.file)} style={{width: w, height: h, display: 'block'}} />
                <div
                  style={{
                    position: 'absolute',
                    left: 14,
                    bottom: 14,
                    background: 'rgba(0,0,0,0.7)',
                    color: 'white',
                    fontSize: 24,
                    fontWeight: 700,
                    padding: '4px 14px',
                    borderRadius: 999,
                  }}
                >
                  {img.caption}
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

/** 画布大小跟着风格数量和截图数量变 */
export const calculateStyleBoardMetadata: CalculateMetadataFunction<StyleBoardProps> = ({props}) => {
  const {w, h} = thumbSize(props.portrait);
  const cols = Math.max(1, props.columns.length);
  const rows = Math.max(1, ...props.columns.map((c) => c.images.length));
  const width = cols * w + (cols + 1) * PAD;
  const height = PAD * 2 + HEADER + COL_HEADER + rows * h + (rows - 1) * GAP;
  // 编码要求宽高为偶数
  return {width: width + (width % 2), height: height + (height % 2)};
};
