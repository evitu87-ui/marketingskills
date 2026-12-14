import cv2, numpy as np, sys
pdf=cv2.imread(sys.argv[1]); clean=cv2.imread(sys.argv[2])
g1=cv2.cvtColor(clean,cv2.COLOR_BGR2GRAY); g2=cv2.cvtColor(pdf,cv2.COLOR_BGR2GRAY)
sift=cv2.SIFT_create(6000); k1,d1=sift.detectAndCompute(g1,None); k2,d2=sift.detectAndCompute(g2,None)
m=cv2.BFMatcher().knnMatch(d1,d2,k=2); good=[a for a,b in m if a.distance<0.7*b.distance]
src=np.float32([k1[x.queryIdx].pt for x in good]); dst=np.float32([k2[x.trainIdx].pt for x in good])
H,mask=cv2.findHomography(src,dst,cv2.RANSAC,3.0); print('matches',len(good),'inliers',int(mask.sum())); print(H)
warp=cv2.warpPerspective(clean,H,(pdf.shape[1],pdf.shape[0]),flags=cv2.INTER_LANCZOS4)
msk=np.zeros(pdf.shape[:2],np.uint8)
cv2.circle(msk,(291,319),76,255,-1)                 # the "4 min" magnifier
cv2.rectangle(msk,(520,838),(960,902),255,-1)       # red text at the bottom
msk=cv2.GaussianBlur(msk,(0,0),4).astype(np.float32)[:,:,None]/255
valid=(warp.sum(2)>0)[:,:,None]
out=(pdf*(1-msk*valid)+warp*(msk*valid)).astype(np.uint8)
cv2.imwrite(sys.argv[3],out,[cv2.IMWRITE_JPEG_QUALITY,88])
