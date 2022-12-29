# Rules Coding
- Comment function.
- Hạn chế sử dụng any ở mức có thể. 
- Khi muốn thêm file custom css, js thì thêm ở src/common/collectionFile.ts
- Khi thêm core js hoặc css thì phải sửa đuôi file và thêm tag bên trong file
```
Thêm đuôi .html:  
+ public/css/core/bootstrap.css.html
+ public/js/cỏe/bootstrap.js.html
Thêm tag <script> cho file js và <style> cho file css: Tham khảo những file khác
```
- Không sử dụng Utilities.formatDate có sẵn từ GAS, vì sẽ dễ format sai thời gian, hay vào đó hãy sử dụng hàm date2String (src/utils/dateUtil.ts)

Waiting for update...