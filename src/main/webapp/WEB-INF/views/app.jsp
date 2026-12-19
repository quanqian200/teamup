<%@ page contentType="text/html;charset=UTF-8" pageEncoding="UTF-8" import="java.util.List,com.teamup.web.AppServlet.Team,com.teamup.web.AppServlet.Review" %>
<%
boolean home=false;
String tab=(String)request.getParameter("tab");
if(session.getAttribute("uid")==null || !("applications".equals(tab)||"reviews".equals(tab))) tab="teams";
boolean applications=tab.equals("applications"),reviews=tab.equals("reviews");
String title=reviews?"申请审核":applications?"我的申请":"组队大厅";
List<Team> teams=(List<Team>) request.getAttribute("teams");
List<Review> requests=(List<Review>) request.getAttribute("reviews");
%>
<%@ include file="top.jspf" %>
<% if(!applications && !reviews){ %>
<a class="btn" data-panel="<%=signed?"create":"login"%>" href="<%=createPanel%>"><%=icon("plus")%>创建队伍</a>
<% } else { %>
<a class="back" href="app">去组队大厅 <%=icon("arrow")%></a>
<% } %>
</div>
<div class="rows">
<% boolean any=false;
if(reviews){
 for(Review review:requests){
 any=true;
%>
<article class="item row">
<div class="avatar"><%=icon("user")%></div>
<div class="info"><h3><%=h(review.applicant())%></h3><p>申请加入「<%=h(review.team())%>」</p></div>
<% if("待审核".equals(review.status())){ %>
<form method="post" action="app" class="actions">
<input type="hidden" name="csrf" value="<%=csrf%>">
<input type="hidden" name="id" value="<%=review.id()%>">
<button name="action" value="reject" class="btn secondary">拒绝</button>
<button name="action" value="approve" class="btn">同意</button>
</form>
<% } else { %>
<span class="status" data-status="<%=h(review.status())%>"><%=h(review.status())%></span>
<% } %>
</article>
<% }
} else {
 for(Team t:teams){
 if(applications && t.status()==null) continue;
 String text=t.name()+" "+t.competition()+" "+t.owner();
 boolean visible=applications || text.toLowerCase(java.util.Locale.ROOT).contains(q.trim().toLowerCase(java.util.Locale.ROOT));
 if(visible) any=true;
%>
<article class="item row type<%=(t.id()-1)%3+1%>" data-text="<%=h(text)%>" <%=visible?"":"hidden"%>>
<div class="avatar"><%=icon("team")%></div>
<div class="info">
<h3><%=h(t.name())%></h3>
<div class="facts"><span><%=icon("cup")%><%=h(t.competition())%></span><span><%=icon("user")%>队长 · <%=h(t.owner())%></span></div>
<p><%=h(t.description())%></p>
</div>
<% if(t.mine()){ %><span class="status">我是队长</span>
<% } else if(t.status()!=null){ %><span class="status" data-status="<%=h(t.status())%>"><%=h(t.status())%></span>
<% } else if(signed){ %>
<form method="post" action="app">
<input type="hidden" name="csrf" value="<%=csrf%>">
<input type="hidden" name="id" value="<%=t.id()%>">
<button name="action" value="apply" class="btn secondary">申请加入 <%=icon("arrow")%></button>
</form>
<% } else { %>
<a class="btn secondary" href="<%=openPanel%>login" data-panel="login">登录后申请 <%=icon("arrow")%></a>
<% } %>
</article>
<% }} %>
</div>
<div class="empty" <%=any?"hidden":""%>>
<%=icon("team")%>
<h3><%=reviews?"暂时没有收到入队申请":applications?"你还没有申请加入队伍":teams.isEmpty()?"还没有队伍，来创建第一支吧":"没有找到相关队伍"%></h3>
<% if(teams.isEmpty()&&!reviews&&!applications){ %>
<a data-panel="<%=signed?"create":"login"%>" href="<%=createPanel%>">创建队伍</a>
<% } else { %><a href="app">浏览全部队伍</a><% } %>
</div>
<%@ include file="end.jspf" %>

