package com.oasys.security.config;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;

@Controller
public class FrontendController {
//
//    @GetMapping(value = {
//            "/",                           // root path
//            "/login",                      // explicitly handle login route
//            "/signup",                     // explicitly handle signup route
//            "/welcome",
//            "/change-password",
//            // explicitly handle welcome route
//            "/{path:^(?!api|static|favicon\\.ico|.*\\..*).*$}", // non-API paths
//            "/{path:^(?!api|static|favicon\\.ico|.*\\..*).*$}/**",
//            "/{[path:[^\\.]*}", "/**/{[path:[^\\.]*}",
//            "/{ \"/\", \"/{path:^(?!api|static).*$}/**\" }"
//    })
//    @RequestMapping(value = { "/", "/{path:^(?!api|static).*$}/**" })
//    public String forward() {
//        return "forward:/index.html";
//    }
//

    @GetMapping(value = {
            "/",
            "/login",
            "/signup",
            "/welcome",
            "/change-password",
            "/guavaGPT",
            "/{path:^(?!api|static|favicon\\.ico|.*\\..*).*$}",
            "/{path:^(?!api|static|favicon\\.ico|.*\\..*).*$}/**",
            "/admin"
    })
    public String forward() {
        return "forward:/index.html";
    }

}
